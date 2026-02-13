import type { Field, GroupField } from 'payload';
import deepMerge from '@/utilities/deepMerge';

type LinkType = (options?: { overrides?: Partial<GroupField> }) => Field;

export const link: LinkType = ({ overrides = {} } = {}) => {
  const linkTypes: Field[] = [
    {
      name: 'reference',
      type: 'relationship',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'reference',
      },
      label: 'Document to link to',
      relationTo: ['pages', 'posts'],
      required: true,
    },
    {
      name: 'url',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'custom',
      },
      label: 'Custom URL',
      required: true,
    },
    {
      name: 'booking',
      type: 'text',
      admin: {
        condition: (_, siblingData) => siblingData?.type === 'booking',
        description:
          '간편상담예약 코드(XX00001), 기타 상품 구글시트의 확정코드 입력, https://docs.google.com/spreadsheets/d/1w2BnXnoVwk6kRc7EX9llMlfl2okQowrwfMyWQ01WKrM',
        width: '50%',
      },
      label: 'Product to book',
      defaultValue: 'XX00001',
      required: true,
    },
  ];
  const linkResult: GroupField = {
    name: 'link',
    type: 'group',
    admin: {
      hideGutter: true,
    },
    fields: [
      {
        name: 'type',
        type: 'radio',
        defaultValue: 'reference',
        options: [
          {
            label: 'Internal link',
            value: 'reference',
          },
          {
            label: 'Custom URL',
            value: 'custom',
          },
          {
            label: 'Book product',
            value: 'booking',
          },
        ],
        required: true,
      },
      {
        name: 'appearance',
        type: 'radio',
        label: 'Appearance',
        defaultValue: 'primary',
        options: [
          {
            label: 'Primary',
            value: 'primary',
          },
          {
            label: 'Secondary',
            value: 'secondary',
          },
          {
            label: 'Accent',
            value: 'accent',
          },
        ],
        required: true,
      },
      {
        name: 'newTab',
        type: 'checkbox',
        label: 'Open in new tab',
      },
      {
        type: 'row',
        fields: [
          {
            name: 'label',
            type: 'text',
            admin: {
              width: '50%',
            },
            required: true,
          },
          ...linkTypes,
        ],
      },
    ],
  };

  return deepMerge(linkResult, overrides);
};
