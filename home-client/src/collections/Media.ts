import type { CollectionConfig } from 'payload';

const webpFormatOptions = {
  format: 'webp',
  options: {
    quality: 80,
  },
} as const;

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'blurIfNotLoggedIn',
      label: '비로그인 시 블러 처리 (Before & After)',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: '체크하면 로그인하지 않은 사용자에게 이미지가 블러 처리되어 보입니다.',
      },
    },
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      name: 'caption',
      type: 'richText',
    },
  ],
  upload: {
    adminThumbnail: 'thumbnail',
    focalPoint: true,
    formatOptions: webpFormatOptions,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'square',
        width: 500,
        height: 500,
        formatOptions: webpFormatOptions,
      },
      {
        name: 'og',
        width: 1200,
        height: 630,
        crop: 'center',
        formatOptions: webpFormatOptions,
      },
    ],
  },
};
