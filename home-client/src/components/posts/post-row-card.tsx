import React from 'react';
import Image from 'next/image';
import { cn } from '@/utilities/cn';
import { Link } from '@/i18n/routing';

export type PostRowCardProps = {
  title: string;
  href?: string;
  date?: string;
  category?: string;
  imageUrl?: string;
  className?: string;
  imagePosition?: string;
};

export function PostRowCard({ title, href = '#', date, category, imageUrl, imagePosition, className }: PostRowCardProps) {
  return (
    <Link href={href} className={cn('block border border-black', className)}>
      <div className="grid grid-cols-1 lg:grid-cols-2">
        <div className="relative h-[230px] border-b border-black lg:h-[350px] lg:border-b-0 lg:border-r">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              style={imagePosition ? { objectPosition: imagePosition } : undefined}
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200" />
          )}
        </div>
        <div className="flex min-h-[120px] flex-col justify-between p-4 lg:h-auto lg:p-[30px]">
          <h3 className="text-lg font-semibold lg:text-2xl">{title}</h3>
          {(date || category) && (
            <p className="pt-3 text-base text-gray-40">
              {date}
              {date && category ? ' • ' : ''}
              {category}
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
