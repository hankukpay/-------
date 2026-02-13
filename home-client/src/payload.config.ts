// storage-adapter-import-placeholder
import { postgresAdapter } from '@payloadcms/db-postgres';
import path from 'path';
import { buildConfig } from 'payload';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

import { Users } from './collections/Users';
import { Media } from './collections/Media';
import { Posts } from './collections/blogs/Posts';
import { defaultLexical } from '@/fields/defaultLexical';
import { Categories } from '@/collections/blogs/Categories';
import { ProductCategories } from '@/collections/ProductCategories';
import { plugins } from '@/plugins';
	import { CTAButtonsBlock } from '@/blocks/CTAButtonsBlock/config';
	import { HtmlEmbedBlock } from '@/blocks/HtmlEmbedBlock/config';
	import { MediaContentBlock } from '@/blocks/MediaContentBlock/config';
	import { Pages } from '@/collections/Pages';
	import { LandingPages } from '@/collections/LandingPages';
	import { TopBanners } from '@/collections/TopBanners';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    livePreview: {
      breakpoints: [
        {
          label: 'Mobile',
          name: 'mobile',
          width: 375,
          height: 667,
        },
        {
          label: 'Tablet',
          name: 'tablet',
          width: 768,
          height: 1024,
        },
        {
          label: 'Desktop',
          name: 'desktop',
          width: 1440,
          height: 900,
        },
      ]
    }
  },
	  collections: [Users, Media, Posts, Categories, ProductCategories, Pages, LandingPages, TopBanners],
	  blocks: [HtmlEmbedBlock, CTAButtonsBlock, MediaContentBlock],
	  editor: defaultLexical,
	  secret: process.env.PAYLOAD_SECRET || '',
  graphQL: {
    disable: true,
  },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    push: process.env.PAYLOAD_DB_PUSH === 'true' || false,
    pool: {
      connectionString: process.env.PAYLOAD_DATABASE_URI || '',
    },
    migrationDir: './src/migrations/payload',
    schemaName: 'cms',
  }),
  localization: {
    locales: ['en', 'ja', 'zh', 'ko'],
    defaultLocale: 'en',
    fallback: false,
  },
  sharp,
  telemetry: false,
  plugins: [
    ...plugins
  ],
});
