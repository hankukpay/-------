#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Run dbt against a writable copy of a DuckDB file, then atomically swap it in place.

Why: If another process is holding the DuckDB file open (read-only), dbt may fail to
open it read-write. Building on a copy avoids lock contention and preserves
incremental state (because the copy starts from the current DB file).

Note: dbt-duckdb derives the DuckDB catalog name from the DB filename. This script
builds in a temporary directory while keeping the same basename to avoid catalog
name mismatches.

Usage:
  ./dbt_swap.sh [dbt args...]
  # default: dbt build

Environment:
  DBT_DUCKDB_TARGET_PATH   Live DuckDB file to publish (default: dbt_pipe.duckdb)
  DBT_SWAP_NO_BASE_COPY    If '1', start from empty DB (no incremental carryover)
  DBT_SWAP_KEEP_FAILED     If '1', keep the working DB file on failure
  DBT_SWAP_DISABLE_REFLINK If '1', avoid copy-on-write clones and use a full copy
  DBT_SWAP_SKIP_CHECKPOINT If '1', skip requesting a checkpoint (not recommended)
EOF
}

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  usage
  exit 0
fi

require_cmd() {
  if ! command -v "$1" >/dev/null 2>&1; then
    echo "Missing required command: $1" >&2
    exit 127
  fi
}

copy_file() {
  local src="$1"
  local dst="$2"

  # Try copy-on-write clones first (fast for large DuckDB files), then fall back.
  if [[ "${DBT_SWAP_DISABLE_REFLINK:-0}" != "1" ]]; then
    if cp --reflink=auto "$src" "$dst" 2>/dev/null; then
      return 0
    fi
    if [[ "$(uname -s)" == "Darwin" ]]; then
      if cp -c "$src" "$dst" 2>/dev/null; then
        return 0
      fi
    fi
  fi
  cp -p "$src" "$dst"
}

require_cmd dbt
require_cmd date
require_cmd mv
require_cmd cp

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$script_dir"

target_db="${DBT_DUCKDB_TARGET_PATH:-dbt_pipe.duckdb}"
target_dir="$(cd "$(dirname "$target_db")" && pwd)"
target_base="$(basename "$target_db")"
target_abs="${target_dir}/${target_base}"

if [[ ! -w "$target_dir" ]]; then
  echo "Target directory is not writable: $target_dir" >&2
  echo "Set DBT_DUCKDB_TARGET_PATH to a writable path, or publish via a symlink outside a read-only mount." >&2
  exit 1
fi

timestamp="$(date +%Y%m%d_%H%M%S)"
work_dir="${target_dir}/.dbt_swap.${target_base}.${timestamp}.$$"
work_db="${work_dir}/${target_base}"
work_wal="${work_db}.wal"
target_wal="${target_abs}.wal"
target_wal_backup=""
did_swap=0

cleanup() {
  local exit_code=$?
  if [[ $exit_code -ne 0 && $did_swap -eq 0 && -n "$target_wal_backup" && -f "$target_wal_backup" ]]; then
    mv -f "$target_wal_backup" "$target_wal" 2>/dev/null || true
  fi
  if [[ $exit_code -ne 0 && "${DBT_SWAP_KEEP_FAILED:-0}" == "1" ]]; then
    echo "dbt failed; keeping working DB at: $work_db" >&2
    return 0
  fi
  rm -rf "$work_dir" 2>/dev/null || true
}
trap cleanup EXIT

mkdir -p "$work_dir"

if [[ "${DBT_SWAP_NO_BASE_COPY:-0}" != "1" && -f "$target_abs" ]]; then
  echo "Copying base DB: $target_abs -> $work_db" >&2
  copy_file "$target_abs" "$work_db"
  if [[ -f "$target_wal" ]]; then
    echo "Copying WAL: $target_wal -> $work_wal" >&2
    copy_file "$target_wal" "$work_wal"
  fi
else
  echo "Starting from empty working DB: $work_db" >&2
  rm -f "$work_db" 2>/dev/null || true
fi

dbt_args=("$@")
if [[ ${#dbt_args[@]} -eq 0 ]]; then
  dbt_args=(build)
fi

checkpoint_flag="0"
if [[ "${DBT_SWAP_SKIP_CHECKPOINT:-0}" != "1" ]]; then
  checkpoint_flag="1"
fi

echo "Running: DBT_DUCKDB_PATH=$work_db DBT_SWAP_DO_CHECKPOINT=$checkpoint_flag dbt ${dbt_args[*]}" >&2
DBT_DUCKDB_PATH="$work_db" DBT_SWAP_DO_CHECKPOINT="$checkpoint_flag" dbt "${dbt_args[@]}"

if [[ "$checkpoint_flag" == "1" ]]; then
  if [[ -s "$work_wal" ]]; then
    echo "WAL is still present after dbt run; refusing to swap: $work_wal" >&2
    echo "Hint: set DBT_SWAP_KEEP_FAILED=1 to inspect the working DB, or DBT_SWAP_SKIP_CHECKPOINT=1 to bypass." >&2
    exit 1
  fi
  rm -f "$work_wal" 2>/dev/null || true
fi

echo "Swapping in new DB: $work_db -> $target_abs" >&2
if [[ -f "$target_wal" ]]; then
  target_wal_backup="${target_abs}.wal.bak.${timestamp}.$$"
  mv -f "$target_wal" "$target_wal_backup"
fi
mv -f "$work_db" "$target_abs"
did_swap=1

rm -f "$target_wal" 2>/dev/null || true
rm -f "$target_wal_backup" 2>/dev/null || true
