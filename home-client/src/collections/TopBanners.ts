import type { CollectionConfig } from 'payload';
import { generatePreviewPath } from '@/utilities/generatePreviewPath';

const COLOR_RGB_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const TopBanners: CollectionConfig<'top-banners'> = {
  slug: 'top-banners',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Site',
    useAsTitle: 'name',
    defaultColumns: ['name', 'order', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, locale, req }) =>
        generatePreviewPath({
          slug: typeof data?.name === 'string' ? data.name : 'top-banner',
          collection: 'top-banners',
          locale: locale?.code,
          req,
        }),
    },
    preview: (data, { locale, req }) =>
      generatePreviewPath({
        slug: typeof data?.name === 'string' ? data.name : 'top-banner',
        collection: 'top-banners',
        locale,
        req,
      }),
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: '어드민에서 관리용으로만 사용됩니다. 실제 배너에는 노출되지 않습니다.',
      },
    },
    {
      name: 'order',
      type: 'number',
      defaultValue: 0,
      required: true,
      admin: {
        position: 'sidebar',
        description: '숫자가 작을수록 먼저 노출됩니다.',
      },
    },
    {
      name: 'enabled',
      label: 'Enabled (per locale)',
      type: 'checkbox',
      localized: true,
      defaultValue: false,
      admin: {
        description: '로케일별로 배너 노출 여부를 제어합니다.',
      },
    },
    {
      name: 'text',
      type: 'text',
      localized: true,
      admin: {
        description: '이모지 지원. 비어있으면 해당 로케일에서 노출되지 않습니다.',
      },
    },
    {
      name: 'link',
      type: 'group',
      fields: [
        {
          name: 'url',
          type: 'text',
          localized: true,
          admin: {
            placeholder: '/events 또는 https://example.com',
            description: '비어있으면 클릭 불가로 노출됩니다.',
          },
        },
        {
          name: 'openInNewTab',
          label: 'Open in new tab',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'style',
      type: 'group',
      admin: {
        position: 'sidebar',
      },
      fields: [
        {
          name: 'backgroundColor',
          type: 'text',
          required: true,
          defaultValue: '#000000',
          validate: (value: unknown) => {
            if (typeof value !== 'string' || value.trim().length === 0) {
              return 'Required';
            }
            return COLOR_RGB_REGEX.test(value) ? true : 'Use RGB hex format like #000000';
          },
          admin: {
            placeholder: '#000000',
          },
        },
        {
          name: 'textColor',
          type: 'text',
          required: true,
          defaultValue: '#FFFFFF',
          validate: (value: unknown) => {
            if (typeof value !== 'string' || value.trim().length === 0) {
              return 'Required';
            }
            return COLOR_RGB_REGEX.test(value) ? true : 'Use RGB hex format like #FFFFFF';
          },
          admin: {
            placeholder: '#FFFFFF',
          },
        },
      ],
    },
  ],
  versions: {
    drafts: {
      autosave: true,
    },
  },
};
