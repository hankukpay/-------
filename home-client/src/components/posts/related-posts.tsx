import React from 'react';
import { PostRowCard, type PostRowCardProps } from '@/components/posts/post-row-card';
import { getTranslations } from 'next-intl/server';

type Props = {
  items: PostRowCardProps[];
};

export async function RelatedPosts({ items }: Props) {
  if (!items?.length) return null;
  const t = await getTranslations('RelatedPosts');
  return (
    <>
      <h4 className="pb-6 text-[18px] font-semibold text-black lg:text-2xl">{t('title')}</h4>
      <div className="flex flex-col gap-5">
        {items.map((p, i) => {
          return <PostRowCard key={i} {...p} />;
        })}
      </div>
    </>
  );
}
