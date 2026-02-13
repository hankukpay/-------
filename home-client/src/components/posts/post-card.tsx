import React from 'react';
import Image from 'next/image';
import { cn } from '@/utilities/cn';
import { Link } from '@/i18n/routing';
import { DraftBadge } from '@/components/posts/draft-badge';

export type PostCardProps = {
  title: string;
  href?: string;
  date?: string;
  category?: string;
  imageUrl?: string;
  imagePosition?: string; // CSS object-position (e.g., '50% 40%')
  className?: string;
  isDraft?: boolean;
};

export function PostCard({
  title,
  href = '#',
  date,
  category,
  imageUrl,
  imagePosition,
  className,
  isDraft,
}: PostCardProps) {
  return (
    <Link
      href={href}
      className={cn('group block w-full bg-white aspect-square lg:aspect-[2/1]', className)}
    >
      <div className="grid h-full grid-rows-[2fr_1fr] lg:grid-cols-2 lg:grid-rows-1 lg:divide-x lg:divide-black">
        {/* Image (left on desktop, top on mobile) */}
        <div className="relative overflow-hidden">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-125"
              style={imagePosition ? { objectPosition: imagePosition } : undefined}
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200" />
          )}
        </div>
        {/* Text info (right on desktop, bottom on mobile) */}
        <div className="flex flex-col justify-between p-4 lg:p-[30px]">
          <div className="space-y-2">
            {isDraft && <DraftBadge />}
            <h3 className="line-clamp-3 text-xl font-bold leading-snug text-black lg:text-2xl">{title}</h3>
          </div>
          {(date || category) && (
            <p className="pt-3 text-sm text-gray-400">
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
