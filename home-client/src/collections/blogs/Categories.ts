import type { CollectionConfig } from 'payload';
import { slugField } from '@/fields/slug';

export const Categories: CollectionConfig<'categories'> = {
  slug: 'categories',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Blogs',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    ...slugField(),
  ]
}