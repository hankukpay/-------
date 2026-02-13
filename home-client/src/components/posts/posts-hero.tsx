import React from 'react';
import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { DraftBadge } from '@/components/posts/draft-badge';

type PostsHeroProps = {
  title: string;
  subtitle?: string;
  featured?: {
    title: string;
    description?: string;
    date?: string;
    category?: string;
    href?: string;
    imageUrl?: string; // Optional; show gray placeholder when missing
    imagePosition?: string; // CSS object-position
    isDraft?: boolean;
  };
};

function PostsTitle(props: { title: string; subtitle: string | undefined }) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:gap-2.5">
      <h1 className="whitespace-pre-line text-xl font-semibold leading-tight lg:text-[36px]">{props.title}</h1>
      {props.subtitle && <p className="whitespace-pre-line text-sm font-medium leading-snug text-gray-400 lg:text-xl">{props.subtitle}</p>}
    </div>
  );
}

function FeaturedPost({ featured }: { featured: PostsHeroProps['featured'] }) {
  return (
    <Link
      href={featured?.href ?? '#'}
      className="group block w-full"
    >
      <div className="grid grid-cols-1 border border-black lg:grid-cols-2">
        {/* Left image */}
        <div className="relative h-[280px] overflow-hidden border-b border-black lg:h-[350px] lg:border-b-0 lg:border-r">
          {featured?.imageUrl ? (
            <Image
              src={featured.imageUrl}
              alt={featured.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-125"
              style={featured.imagePosition ? { objectPosition: featured.imagePosition } : undefined}
              priority
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200" />
          )}
        </div>

        {/* Right content */}
        <div className="flex h-[280px] flex-col justify-between p-[30px] lg:h-[350px]">
          <div className="space-y-5">
            <div className="space-y-3">
              {featured?.isDraft && <DraftBadge />}
              <h2 className="text-xl font-semibold leading-tight lg:text-[36px]">{featured?.title}</h2>
            </div>
            {featured?.description && <p className="text-[20px] leading-snug text-gray-400">{featured.description}</p>}
          </div>
          <div className="pt-6 text-sm text-gray-400">
            {(featured?.date || featured?.category) && (
              <p>
                {featured.date}
                {featured.date && featured.category ? ' • ' : ''}
                {featured.category}
              </p>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

export function PostsHero({ title, subtitle, featured }: PostsHeroProps) {
  return (
    <div className="flex flex-col gap-10">
      <PostsTitle title={title} subtitle={subtitle} />
      <FeaturedPost featured={featured} />
    </div>
  );
}
