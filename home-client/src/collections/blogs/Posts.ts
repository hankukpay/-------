import type { CollectionConfig } from 'payload';
import { generatePreviewPath } from '@/utilities/generatePreviewPath';
import { slugField } from '@/fields/slug';
import { populateAuthors } from '@/collections/blogs/hooks/populateAuthors';
import { MetaDescriptionField, MetaImageField, MetaTitleField, OverviewField, PreviewField } from '@payloadcms/plugin-seo/fields';
import { revalidateDelete, revalidatePost } from '@/collections/blogs/hooks/revalidatePost';
import { resolveWrittenLocales } from '@/collections/blogs/hooks/resolveWrittenLocales';

export const Posts: CollectionConfig<'posts'> = {
  slug: 'posts',
  access: {
    read: () => true,
    // TODO Setup Authorization
    // create: authenticated,
    // delete: authenticated,
    // read: authenticatedOrPublished,
    // update: authenticated,
  },
  defaultPopulate: {
    title: true,
    slug: true,
    categories: true,
    heroImage: true,
    publishedAt: true,
    meta: {
      image: true,
      description: true,
    },
    writtenLocales: true,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Blogs',
    defaultColumns: ['title', 'categories', '_status', 'authors', 'updatedAt', 'writtenLocales'],
    livePreview: {
      url: ({ data, locale, req }) =>
        generatePreviewPath({
          slug: typeof data?.slug === 'string' ? data.slug : '',
          collection: 'posts',
          locale: locale?.code,
          req,
        }),
    },
    preview: (data, { locale, req }) =>
      generatePreviewPath({
        slug: typeof data?.slug === 'string' ? data.slug : '',
        collection: 'posts',
        locale,
        req,
      }),
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      localized: true,
      required: true,
    },
    ...slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'authors',
          type: 'relationship',
          relationTo: 'users',
          hasMany: true,
          admin: {
            allowCreate: false,
            allowEdit: false,
          },
        },
        // This field is only used to populate the user data via the `populateAuthors` hook
        // This is because the `user` collection has access control locked to protect user privacy
        // GraphQL will also not return mutated user data that differs from the underlying schema
        {
          name: 'populatedAuthors',
          type: 'array',
          access: {
            update: () => false,
          },
          admin: {
            disabled: true,
            readOnly: true,
          },
          fields: [
            {
              name: 'id',
              type: 'text',
            },
            {
              name: 'name',
              type: 'text',
            },
          ],
        },
        {
          name: 'publishedAt',
          type: 'date',
          admin: {
            date: {
              pickerAppearance: 'dayAndTime',
            },
          },
          hooks: {
            beforeChange: [
              ({ siblingData, value }) => {
                if (siblingData._status === 'published' && !value) {
                  return new Date();
                }
                return value;
              },
            ],
          },
        },
        {
          name: 'writtenLocales',
          type: 'text',
          virtual: true,
          hooks: {
            afterRead: [resolveWrittenLocales],
          },
          admin:{
            readOnly: true,
          }
        },
      ],
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Content',
          fields: [
            {
              name: 'heroImage',
              type: 'upload',
              relationTo: 'media',
              localized: true,
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
              localized: true,
            },
          ],
        },
        {
          label: 'Meta',
          fields: [
            {
              name: 'relatedPosts',
              type: 'relationship',
              filterOptions: ({ id }) => {
                return {
                  id: {
                    not_in: [id],
                  },
                };
              },
              hasMany: true,
              relationTo: 'posts',
              admin: {
                allowCreate: false,
              },
            },
            {
              name: 'categories',
              type: 'relationship',
              hasMany: true,
              relationTo: 'categories',
            },
            {
              name: 'relatedProductCategories',
              label: 'Related Product Categories',
              type: 'relationship',
              relationTo: 'productCategories',
              hasMany: true,
              admin: {
                description: 'Choose the product categories that relate to this post (multi-select).',
              },
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),
            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,
              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
  ],
  hooks: {
    afterChange: [revalidatePost],
    afterRead: [populateAuthors],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
};
