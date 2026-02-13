import { drizzle } from 'drizzle-orm/postgres-js';
import * as schema from './schema';
import { DATABASE_URL } from '@/lib/constants';

export const db = drizzle({
  connection: DATABASE_URL,
  schema,
});