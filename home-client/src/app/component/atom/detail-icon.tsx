'use client';
import ArrowRightIcon from '@/assets/icons/ic-arrow-right.svg';
import React from 'react';
import clsx from 'clsx';

type DetailIconProps = {
  children: React.ReactNode;
  className?: string;
  iconFill: 'fill-black' | 'fill-white';
};

export function DetailIcon(props: DetailIconProps) {
  const classes = clsx([props.className, 'flex h-6 cursor-pointer items-center']);
  const fill = clsx([props.iconFill]);
  return (
    <span className={classes}>
      {props.children}
      <ArrowRightIcon width={24} height={24} className={fill} />
    </span>
  );
}
