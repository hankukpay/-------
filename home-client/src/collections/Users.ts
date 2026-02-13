import type { CollectionConfig } from 'payload';

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    tokenExpiration: 31536000,
    maxLoginAttempts: 5,
    lockTime: 600 * 1000,
  },
  fields: [
    // Email added by default
    // Add more fields as needed
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'nickname',
      type: 'text',
      defaultValue: 'Seye Clinic',
      admin: {
        description: 'This is the nickname that will be displayed as the author of the blog post',
      },
      required: true,
    },
  ],
};
