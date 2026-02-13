'use client';
import clsx from 'clsx';

type AdaptiveBoxProps = {
  children: React.ReactNode;
  className?: string;
};

export function AdaptiveBox(props: AdaptiveBoxProps) {
  return (
    <div className={clsx(['w-full', props.className])}>
      <div className="mx-auto flex max-w-screen-xl justify-between">{props.children}</div>
    </div>
  );
}
