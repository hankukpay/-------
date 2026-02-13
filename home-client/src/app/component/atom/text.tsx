'use client';
import clsx from 'clsx';
import React from 'react';
import { useTranslations } from 'next-intl';

type TextType = 'title' | 'description' | 'small-title';

type TextProps = {
  type?: TextType;
  className?: string;
  value: string;
};

export function Text(props: TextProps) {
  const classes = clsx(
    props.className && props.className,
    !props.type && props.className,
    props.type === 'title' && 'line-clamp-2 break-words pt-0.5 text-left text-base font-bold text-black lg:text-2xl',
    props.type === 'small-title' && 'line-clamp-2 break-words pt-0.5 text-left text-sm font-bold text-black lg:text-base',
    props.type === 'description' && 'break-words pt-2.5 text-left text-xs text-gray-40 lg:pt-5 lg:text-sm',
  );
  return <p className={classes}>{props.value}</p>;
}

type TextAmountProps = {
  className?: string;
  amount?: number;
  isGroup: boolean;
};

export function TextAmount(props: TextAmountProps) {
  const t = useTranslations('TextAmount');
  const rangeSymbol = props.isGroup ? '~' : '';
  return (
    <p className={clsx(props.className, 'text-left text-sm font-bold text-black lg:text-base')}>
      {props.amount ? `${props.amount.toLocaleString()} ${t('currencyUnit')} ${rangeSymbol}` : t('consultationNotice')}
    </p>
  );
}

type TextEventProps = {
  className?: string;
  remain?: number;
};

export function TextEvent(props: TextEventProps) {
  const classes = clsx(props.className ? props.className : 'flex justify-between text-xxs font-bold text-orange-550');
  return (
    <div className={classes}>
      <p>EVENT</p>
      {props.remain ? <p>{`D-${props.remain.toString()}`}</p> : undefined}
    </div>
  );
}
