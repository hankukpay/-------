'use client';

import type { PayloadAdminBarProps, PayloadMeUser } from '@payloadcms/admin-bar';
import { PayloadAdminBar } from '@payloadcms/admin-bar';

import { usePathname, useRouter, useSearchParams, useSelectedLayoutSegments } from 'next/navigation';
import React, { useState } from 'react';

import './index.scss';

import { getClientSideURL } from '@/utilities/getURL';
import { cn } from '@/utilities/cn';

const baseClass = 'admin-bar';

const collectionLabels = {
  posts: {
    plural: 'Posts',
    singular: 'Post',
  },
};

const Title: React.FC = () => <span>Dashboard</span>;

export const AdminBar: React.FC<{
  adminBarProps?: PayloadAdminBarProps;
}> = (props) => {
  const { adminBarProps } = props || {};
  const segments = useSelectedLayoutSegments();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [show, setShow] = useState(false);
  const [previewActive, setPreviewActive] = useState(Boolean(adminBarProps?.preview));
  const [isEnteringPreview, setIsEnteringPreview] = useState(false);
  const collection = (collectionLabels[segments?.[0] as keyof typeof collectionLabels] ? segments[0] : 'pages') as keyof typeof collectionLabels;
  const router = useRouter();

  const onAuthChange = React.useCallback((user: PayloadMeUser) => {
    setShow(Boolean(user?.id));
  }, []);

  React.useEffect(() => {
    setPreviewActive(Boolean(adminBarProps?.preview));
  }, [adminBarProps?.preview]);

  const handleEnterPreview = React.useCallback(() => {
    if (isEnteringPreview) return;

    const search = searchParams?.toString();
    const currentPath = `${pathname}${search ? `?${search}` : ''}`;

    setIsEnteringPreview(true);

    fetch(`/api/preview/enter?path=${encodeURIComponent(currentPath)}`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((message) => {
            throw new Error(message || 'Failed to enter preview mode');
          });
        }

        setPreviewActive(true);
        router.refresh();
      })
      .catch((error) => {
        console.error('Failed to enter preview mode', error);
      })
      .finally(() => {
        setIsEnteringPreview(false);
      });
  }, [isEnteringPreview, pathname, router, searchParams]);

  const handlePreviewExit = React.useCallback(() => {
    setPreviewActive(false);
    adminBarProps?.onPreviewExit?.();

    fetch('/api/exit-preview').then(() => {
      router.refresh();
    });
  }, [adminBarProps, router]);

  return (
    <div
      className={cn(baseClass, 'bg-black py-2 text-white', {
        block: show,
        hidden: !show,
      })}
    >
      <div className="container mx-auto">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <PayloadAdminBar
              {...adminBarProps}
              preview={previewActive}
              className="py-2 text-white"
              classNames={{
                controls: 'font-medium text-white',
                logo: 'text-white',
                user: 'text-white',
              }}
              cmsURL={getClientSideURL()}
              collectionSlug={collection}
              collectionLabels={{
                plural: collectionLabels[collection]?.plural || 'Pages',
                singular: collectionLabels[collection]?.singular || 'Page',
              }}
              logo={<Title />}
              onAuthChange={onAuthChange}
              onPreviewExit={handlePreviewExit}
              style={{
                backgroundColor: 'transparent',
                padding: 0,
                position: 'relative',
                zIndex: 'unset',
              }}
            />
          </div>
          {!previewActive && (
            <button
              type="button"
              className="text-[13px] font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
              disabled={isEnteringPreview}
              onClick={handleEnterPreview}
            >
              {isEnteringPreview ? 'Enabling preview...' : 'Enter preview mode'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
