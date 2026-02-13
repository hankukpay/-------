import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  out: './drizzle',
  dbCredentials: {
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: parseInt(process.env.DATABASE_PORT ?? '5432'),
    user: process.env.DATABASE_USERNAME ?? 'NOT_SET',
    password: process.env.DATABASE_PASSWORD ?? 'NOT_SET',
    database: process.env.DATABASE_NAME ?? 'NOT_SET',
  },
  schema: './src/schema.ts',
});
