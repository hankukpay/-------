import type { CollectionConfig } from 'payload';
import { slugField } from '@/fields/slug';

export const ProductCategories: CollectionConfig<'productCategories'> = {
  slug: 'productCategories',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'title',
    group: 'Products',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    ...slugField(),
  ],
};
