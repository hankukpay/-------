import type { Block } from 'payload';

export const HtmlEmbedBlock: Block = {
  slug: 'html-embed',
  labels: {
    singular: 'HTML Embed',
    plural: 'HTML Embeds',
  },
  fields: [
    {
      name: 'html',
      type: 'code',
      required: true,
      label: 'HTML Markup',
      localized: true,
      admin: {
        language: 'html',
        description: 'Paste trusted embed markup. Scripts run on the page, so audit carefully.',
      },
    },
  ],
};
