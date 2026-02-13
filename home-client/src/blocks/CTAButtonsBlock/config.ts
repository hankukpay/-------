import type { Block } from 'payload';
import { link } from '@/fields/link';

export const CTAButtonsBlock: Block = {
  slug: 'cta-buttons',
  labels: {
    singular: 'CTA Buttons',
    plural: 'CTA Buttons',
  },
  fields: [
    {
      name: 'buttons',
      type: 'array',
      label: 'Buttons',
      minRows: 1,
      maxRows: 3,
      required: true,
      labels: {
        singular: 'Button',
        plural: 'Buttons',
      },
      fields: [
        link(),
      ],
    },
  ],
};
