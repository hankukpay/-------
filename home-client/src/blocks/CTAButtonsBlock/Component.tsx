'use client';
import { cn } from '@/utilities/cn';
import type { CtaButtons as CtaButtonsBlockProps } from '@/payload-types';
import React, { useCallback } from 'react';
import { Link, useRouter } from '@/i18n/routing';
import { useLocalStore } from '@/app/libs/local-store';
import { getProductsByCodes } from '@/app/libs/action/product.actions';

type Props = CtaButtonsBlockProps & {
  className?: string;
};

type Button = NonNullable<CtaButtonsBlockProps['buttons']>[number];
type LinkField = NonNullable<Button['link']>;
type ReferenceField = LinkField['reference'];

const buttonClass = (appearance: LinkField['appearance']) =>
  cn(
    'min-w-[200px] not-prose block inline-flex h-16 items-center justify-center rounded-lg px-[32px] py-4 text-[1.125rem] font-bold shadow-lg hover:shadow-xl active:shadow-md',
    'transition-colors duration-150 ease-in-out',
    {
      'bg-[hsl(0,0%,13%)] hover:bg-[hsl(0,0%,18%)] active:bg-[hsl(0,0%,10%)] text-white': appearance === 'primary',
      'bg-[hsl(0,0%,88%)] hover:bg-[hsl(0,0%,82%)] active:bg-[hsl(0,0%,75%)] text-[hsl(0,0%,10%)]': appearance === 'secondary',
      'bg-[hsl(16,94%,61%)] hover:bg-[hsl(16,94%,56%)] active:bg-[hsl(16,94,50%)] text-white': appearance === 'accent',
    },
  );

export const CTAButtonsBlock: React.FC<Props> = ({ buttons, className }) => {
  const router = useRouter();
  const setCart = useLocalStore((state) => state.setCartProducts);

  const handleBookingClick = useCallback(
    (code?: string) => {
      if (!code) return;
      const products = getProductsByCodes([code])
        .then(setCart)
        .then(() => router.push('/cart'));
    },
    [router, setCart],
  );

  if (!buttons?.length) return null;

  return (
    <div className={cn('grid justify-center gap-3 sm:auto-cols-[minmax(200px,auto)] sm:grid-flow-col', className)}>
      {buttons.map((button, index) => {
        const link = button.link;
        const key = button.id ?? `cta-button-${index}`;
        return (
          <Link
            key={key}
            href={getHref(link) ?? '#'}
            onClick={
              link.type === 'booking'
                ? (e) => {
                    e.preventDefault();
                    handleBookingClick(link.booking?.trim());
                  }
                : undefined
            }
            className={buttonClass(button.link.appearance)}
            target={Boolean(link.newTab) ? '_blank' : undefined}
            rel={Boolean(link.newTab) ? 'noopener' : undefined}
          >
            {link.label}
          </Link>
        );
      })}
    </div>
  );
};

const getReferenceHref = (reference: ReferenceField) => {
  if (!reference) return null;

  const { relationTo, value } = reference;
  if (!value || typeof value !== 'object') return null;

  const slugValue = 'slug' in value ? value.slug : null;
  const slug = typeof slugValue === 'string' ? slugValue.trim() : '';
  if (!slug) return null;

  return relationTo === 'posts' ? `/posts/${slug}` : `/${slug}`;
};

const getHref = (link: LinkField) => {
  if (link.type === 'reference') {
    return getReferenceHref(link.reference);
  } else if (link.type === 'booking') {
    return '/cart';
  } else if (link.type === 'custom') {
    const url = link.url?.trim();
    if (!url) return null;
    if (url.startsWith('http://')) {
      return `https://${url.slice(7)}`;
    } else if (url.startsWith('https://')) {
      return link.url;
    } else {
      return `https://${url}`;
    }
  }
};
