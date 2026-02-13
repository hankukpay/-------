"use client";
import React from 'react';
import { Link } from '@/i18n/routing';
import { cn } from '@/utilities/cn';

type PaginationProps = {
  current: number;
  total: number;
  basePath: string; // e.g., '/posts'
  searchParams?: Record<string, string | string[] | undefined>;
};

function buildHref(base: string, targetPage: number, searchParams?: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();
  if (searchParams) {
    for (const [k, v] of Object.entries(searchParams)) {
      if (k === 'page') continue;
      if (Array.isArray(v)) {
        v.forEach((vv) => params.append(k, vv));
      } else if (typeof v === 'string') {
        params.set(k, v);
      }
    }
  }
  params.set('page', String(targetPage));
  const qs = params.toString();
  return qs ? `${base}?${qs}` : `${base}`;
}

export function Pagination({ current, total, basePath, searchParams }: PaginationProps) {
  if (total <= 1) return null;

  const start = Math.max(1, current - 2);
  const end = Math.min(total, start + 4);
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);

  const disabledBtn = 'pointer-events-none opacity-40';
  const btnBase =
    'inline-flex h-9 items-center justify-center rounded border border-black px-3 text-sm text-gray-60 hover:bg-black hover:text-white transition-colors';
  const pageBase =
    'inline-flex h-9 min-w-9 items-center justify-center rounded border border-black px-2 text-sm transition-colors';

  return (
    <div className="flex items-center justify-center gap-2">
      {/* Prev */}
      <Link
        href={current > 1 ? buildHref(basePath, current - 1, searchParams) : '#'}
        scroll={false}
        prefetch={false}
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => e.preventDefault()}
        className={cn(btnBase, { [disabledBtn]: current <= 1 })}
        aria-disabled={current <= 1}
        aria-label="Previous page"
      >
        Prev
      </Link>
      {/* Pages */}
      {pages.map((p) => (
        <Link
          key={p}
          href={buildHref(basePath, p, searchParams)}
          scroll={false}
          prefetch={false}
          onMouseDown={(e) => e.preventDefault()}
          onPointerDown={(e) => e.preventDefault()}
          className={cn(pageBase, {
            'bg-black text-white': p === current,
            'bg-white text-gray-60 hover:bg-black hover:text-white': p !== current,
          })}
          aria-current={p === current ? 'page' : undefined}
          aria-label={`Go to page ${p}`}
        >
          {p}
        </Link>
      ))}
      {/* Next */}
      <Link
        href={current < total ? buildHref(basePath, current + 1, searchParams) : '#'}
        scroll={false}
        prefetch={false}
        onMouseDown={(e) => e.preventDefault()}
        onPointerDown={(e) => e.preventDefault()}
        className={cn(btnBase, { [disabledBtn]: current >= total })}
        aria-disabled={current >= total}
        aria-label="Next page"
      >
        Next
      </Link>
    </div>
  );
}
