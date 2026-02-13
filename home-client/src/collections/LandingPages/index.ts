import type { CollectionConfig } from 'payload';
import { generatePreviewPath } from '@/utilities/generatePreviewPath';
import { slugField } from '@/fields/slug';
import { revalidateLanding, revalidateLandingDelete } from './hooks/revalidateLanding';

export const LandingPages: CollectionConfig<'landing-pages'> = {
  slug: 'landing-pages',
  access: {
    read: () => true,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    livePreview: {
      url: ({ data, locale, req }) =>
        generatePreviewPath({
          slug: typeof data?.slug === 'string' ? data.slug : '',
          collection: 'landing-pages',
          locale: locale?.code,
          req,
        }),
    },
    preview: (data, { locale, req }) =>
      generatePreviewPath({
        slug: typeof data?.slug === 'string' ? data.slug : '',
        collection: 'landing-pages',
        locale,
        req,
      }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    ...slugField(),
    {
      name: 'html',
      type: 'code',
      required: true,
      admin: {
        language: 'html',
        description: '전체 HTML 문서를 입력하세요. 로케일 없이 동일 HTML이 노출됩니다. 신뢰된 소스만 사용하세요.',
      },
    },
  ],
  hooks: {
    afterChange: [revalidateLanding],
    afterDelete: [revalidateLandingDelete],
  },
  versions: {
    drafts: {
      autosave: true,
    },
  },
};
