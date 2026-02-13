import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import ArrowRightCircleIcon from '@/assets/icons/ic-arrow-right-circle.svg';
import { Link } from '@/i18n/routing';
import { Post } from '@/payload-types';
import { extractMedia } from '@/utilities/media-utils';

type SubCategoryRelatedPostProps = {
  post: Post;
};

export async function SubCategoryRelatedPost({ post }: SubCategoryRelatedPostProps) {
  const t = await getTranslations('ProductsPage');
  const heroMedia = extractMedia(post?.heroImage || post?.meta?.image);
  const heroUrl = heroMedia.url;
  const heroPos = heroMedia.pos;

  return (
    <Link href={`/posts/${post.slug}`} className="mx-auto block w-[345px] bg-black lg:w-[800px]">
      <div className="flex flex-col lg:flex-row lg:p-[30px]">
        <div className="relative h-[200px] border border-black lg:aspect-square lg:h-[230px]">
          {heroUrl ? (
            <Image
              src={heroUrl}
              alt={post.title}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              style={heroPos ? { objectPosition: heroPos } : undefined}
            />
          ) : (
            <div className="absolute inset-0 bg-neutral-200" />
          )}
        </div>
        <div className="relative h-[200px] p-4 lg:h-auto lg:px-[30px] lg:py-0">
          <h3 className="mb-2 text-lg font-semibold text-white lg:text-2xl">{post.title}</h3>
          {post.meta?.description && (
            <p className="line-clamp-3 text-[14px] font-semibold text-white lg:line-clamp-none lg:text-base">
              {post.meta.description}
            </p>
          )}
          <div className="absolute bottom-4 right-4 flex items-center justify-center gap-4 bg-gray-10 px-4 py-2 text-[14px] lg:bottom-0 lg:right-0 lg:px-6 lg:py-3 lg:text-base">
            {t('relatedPostCTA')}
            <ArrowRightCircleIcon className="size-[20px]" />
          </div>
        </div>
      </div>
    </Link>
  );
}
