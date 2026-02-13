import { Plugin } from 'payload';
import { seoPlugin } from '@payloadcms/plugin-seo';
import { GenerateTitle, GenerateURL } from '@payloadcms/plugin-seo/types';
import { Post } from '@/payload-types';
import { s3Storage } from '@payloadcms/storage-s3';
import { getServerSideURL } from '@/utilities/getURL';
import { searchPlugin } from '@payloadcms/plugin-search';

const generateTitle: GenerateTitle<Post> = ({ doc }) => {
  return doc?.title ? `${doc.title} | See Your Beauty, Seye Clinic` : 'See Your Beauty, Seye Clinic';
};

const generateURL: GenerateURL = ({ doc, collectionSlug }) => {
  const url = getServerSideURL();

  if (collectionSlug === 'posts') {
    return `${url}/posts/${doc.slug}`;
  }
  if (collectionSlug === 'pages') {
    return doc?.slug ? `${url}/${doc.slug}` : url;
  }
  return url;
};

const storageBucket = process.env.PAYLOAD_S3_BUCKET;

const storagePlugin = storageBucket
  ? s3Storage({
      collections: {
        media: {
          prefix: 'payloadcms/media/',
        },
      },
      bucket: storageBucket,
      config: {
        region: 'ap-northeast-2',
      },
    })
  : null;

export const plugins: Plugin[] = [
  seoPlugin({
    generateTitle,
    generateURL,
  }),
  ...(storagePlugin ? [storagePlugin] : []),
  searchPlugin({
    collections: ['posts'],
    searchOverrides: {
      fields: ({ defaultFields }) => {
        const fieldsWithPopulatedDoc = defaultFields.map((field) =>
          field.type === 'relationship' && field.name === 'doc'
            ? {
                ...field,
                maxDepth: 2,
              }
            : field
        );

        return [
          ...fieldsWithPopulatedDoc,
          {
            name: 'description',
            type: 'textarea',
            localized: true,
            admin: {
              readOnly: true,
            },
          },
          {
            name: 'publishedAt',
            type: 'date',
            admin: {
              readOnly: true,
            }
          }
        ];
      },
    },
    beforeSync: ({ originalDoc, searchDoc }) => {
      return {
        ...searchDoc,
        description: originalDoc.meta.description ?? undefined,
        publishedAt: originalDoc.publishedAt ?? undefined
      };
    },
  }),
];
