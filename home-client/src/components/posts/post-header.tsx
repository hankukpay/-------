import React from 'react';
import Image from 'next/image';
import { AdaptiveBox } from '@/app/component/atom/adaptive-box';
import { DraftBadge } from '@/components/posts/draft-badge';

type PostHeaderProps = {
  title: string;
  date?: string;
  category?: string;
  imageUrl?: string;
  imagePosition?: string;
  isDraft?: boolean;
};

export function PostHeader({ title, date, category, imageUrl, imagePosition, isDraft }: PostHeaderProps) {
  return (
    <div className="flex flex-col gap-5 bg-white lg:gap-10">
        <div className="relative aspect-square border border-black ">
          {imageUrl ? (
            <Image
              src={imageUrl}
              alt={title}
              fill
              sizes="100vw"
              className="object-cover"
              style={imagePosition ? { objectPosition: imagePosition } : undefined}
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200" />
          )}
        </div>
        <div>
          {isDraft && <DraftBadge />}
          <h1 className="text-xl font-semibold leading-loose lg:text-[36px] lg:leading-normal">{title}</h1>
          {(date || category) && (
            <p className="text-sm text-gray-40">
              {date}
              {date && category ? ' • ' : ''}
              {category}
            </p>
          )}
        </div>
    </div>
  );
}
