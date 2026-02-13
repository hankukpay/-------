'use client';
import clsx from 'clsx';

type DividerProps = {
  className?: string;
};

const base = ['border-gray-10 lg:h-4 h-3 w-full bg-gray-10'];

export function Divider(props: DividerProps) {
  return <div className={clsx([base, props.className])}></div>;
}
