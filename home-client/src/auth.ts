import { betterAuth } from 'better-auth';
import { drizzle } from 'drizzle-orm/node-postgres';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import * as authSchema from '@/db/schema/auth-schema';
const db = drizzle({
  connection: process.env.PAYLOAD_DATABASE_URI!,
});

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
    usePlural: true,
    schema: { ...authSchema },
  }),
  secret: process.env.BETTER_AUTH_SECRET!,
  baseURL: process.env.NEXT_PUBLIC_SERVER_URL!,
  socialProviders: {
    google: {
      clientId: process.env.BETTER_AUTH_GOOGLE_CLIENT_ID!,
      clientSecret: process.env.BETTER_AUTH_GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 34560000,
  },
  advanced: {
    cookiePrefix: 'seye-auth',
  }
});
