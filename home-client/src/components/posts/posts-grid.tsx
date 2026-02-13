import React from 'react';
import { PostCard, type PostCardProps } from '@/components/posts/post-card';
import { cn } from '@/utilities/cn';

type PostsGridProps = {
  posts: PostCardProps[];
};

export function PostsGrid({ posts }: PostsGridProps) {
  // Render as 2xN grid on desktop, 1xN on mobile
  return (
    <div className='grid grid-cols-1 gap-0 lg:grid-cols-2'>
      {posts.map((post, idx) => {
        const mobileTop = idx === 0 ? 'border-t' : 'border-t-0';

        const isFirstRowLG = idx < 2;
        const isFirstColLG = idx % 2 === 0;
        const lgTop = isFirstRowLG ? 'lg:border-t' : 'lg:border-t-0';
        const lgLeft = isFirstColLG ? 'lg:border-l' : 'lg:border-l-0';

        const classes = cn('border-black border-l border-r border-b', mobileTop, lgTop, lgLeft);
        return <PostCard key={idx} {...post} className={classes} />;
      })}
    </div>
  );
}
