Welcome to your new dbt project!

## DuckDB file is read-only / locked?

If another process is holding the DuckDB file open (read-only), `dbt run/build` may not be able to open it for writing.

Use `dbt_swap.sh` to build on a writable copy and then atomically swap it in place (keeps incremental state by copying the current DB file first):

- `./dbt_swap.sh` (defaults to `dbt build`)
- `./dbt_swap.sh run --select <model>`

`dbt-duckdb` derives the DuckDB catalog name from the DuckDB filename, so `dbt_swap.sh`
builds in a temporary directory while keeping the same basename to avoid catalog
name mismatches.

Environment:
- `DBT_DUCKDB_TARGET_PATH`: live DuckDB file to publish (default: `dbt_pipe.duckdb`)
- `DBT_SWAP_NO_BASE_COPY=1`: start from empty DB (no incremental carryover)

### Using the starter project

Try running the following commands:
- dbt run
- dbt test


### Resources:
- Learn more about dbt [in the docs](https://docs.getdbt.com/docs/introduction)
- Check out [Discourse](https://discourse.getdbt.com/) for commonly asked questions and answers
- Join the [chat](https://community.getdbt.com/) on Slack for live discussions and support
- Find [dbt events](https://events.getdbt.com) near you
- Check out [the blog](https://blog.getdbt.com/) for the latest news on dbt's development and best practices
