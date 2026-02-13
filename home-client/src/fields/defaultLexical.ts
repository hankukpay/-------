import { BlocksFeature, EXPERIMENTAL_TableFeature, FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical';
import {
  TextColorFeature,
  TextFontFamilyFeature,
  TextLetterSpacingFeature,
  TextLineHeightFeature,
  TextSizeFeature,
} from 'payload-lexical-typography';
import { CTAButtonsBlock } from '@/blocks/CTAButtonsBlock/config';
import { HtmlEmbedBlock } from '@/blocks/HtmlEmbedBlock/config';
import { MediaContentBlock } from '@/blocks/MediaContentBlock/config';

export const defaultLexical = lexicalEditor({
  features: ({ defaultFeatures }) => [
    ...defaultFeatures,
    FixedToolbarFeature(),
    BlocksFeature({
      blocks: [HtmlEmbedBlock, CTAButtonsBlock, MediaContentBlock],
      inlineBlocks: [],
    }),
    TextColorFeature({}),
    TextSizeFeature(),
    TextLetterSpacingFeature(),
    TextLineHeightFeature(),
    TextFontFamilyFeature(),
    EXPERIMENTAL_TableFeature(),
    // LinkFeature({
    //   enabledCollections: [],
    //   fields: ({ defaultFields }) => {
    //     const defaultFieldsWithoutUrl = defaultFields.filter((field) => {
    //       if ('name' in field && field.name === 'url') return false;
    //       return true;
    //     });
    //
    //     return [
    //       ...defaultFieldsWithoutUrl,
    //       {
    //         name: 'url',
    //         type: 'text',
    //         admin: {
    //           condition: (_data, siblingData) => siblingData?.linkType !== 'internal',
    //         },
    //         label: ({ t }) => t('fields:enterURL'),
    //         required: true,
    //         validate: ((value, options) => {
    //           if ((options?.siblingData as LinkFields)?.linkType === 'internal') {
    //             return true; // no validation needed, as no url should exist for internal links
    //           }
    //           return value ? true : 'URL is required';
    //         }) as TextFieldSingleValidation,
    //       },
    //     ];
    //   },
    // }),
  ],
});
