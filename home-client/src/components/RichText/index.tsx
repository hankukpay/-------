import type { HTMLAttributes } from 'react';
import type { DefaultNodeTypes, DefaultTypedEditorState, SerializedBlockNode, SerializedLinkNode } from '@payloadcms/richtext-lexical';
import { type JSXConvertersFunction, LinkJSXConverter, RichText as ConvertRichText } from '@payloadcms/richtext-lexical/react';
import { TypographyJSXConverters } from 'payload-lexical-typography/converters';
import { cn } from '@/utilities/cn';
import { CTAButtonsBlock } from '@/blocks/CTAButtonsBlock/Component';
import { HtmlEmbedBlock } from '@/blocks/HtmlEmbedBlock/Component';
import { MediaContentBlock } from '@/blocks/MediaContentBlock/Component';
import { CtaButtons as CTAButtonsBlockProps, HtmlEmbed as HtmlEmbedBlockProps, MediaContent as MediaContentBlockProps } from '@/payload-types';

type NodeTypes =
  | DefaultNodeTypes
  | SerializedBlockNode<HtmlEmbedBlockProps>
  | SerializedBlockNode<CTAButtonsBlockProps>
  | SerializedBlockNode<MediaContentBlockProps>;

const internalDocToHref = ({ linkNode }: { linkNode: SerializedLinkNode }) => {
  const doc = linkNode.fields.doc;
  if (!doc) return '#';
  const { value, relationTo } = doc;
  if (typeof value !== 'object' || !value) return '#';
  const slug = value.slug;
  if (!slug) return '#';
  return relationTo === 'posts' ? `/posts/${slug}` : `/${slug}`;
};

const jsxConverters: JSXConvertersFunction<NodeTypes> = ({ defaultConverters }) => ({
  ...defaultConverters,
  ...LinkJSXConverter({ internalDocToHref }),
  ...TypographyJSXConverters,
  blocks: {
    'html-embed': ({ node }) => <HtmlEmbedBlock {...node.fields} />,
    'cta-buttons': ({ node }) => <CTAButtonsBlock {...node.fields} />,
    'media-content': ({ node }) => <MediaContentBlock {...node.fields} />,
  },
});

type Props = {
  data: DefaultTypedEditorState;
  enableGutter?: boolean;
  enableProse?: boolean;
} & HTMLAttributes<HTMLDivElement>;

export default function RichText({ data, className, enableProse = true, enableGutter = true, ...rest }: Props) {
  return (
    <ConvertRichText
      data={data}
      converters={jsxConverters}
      className={cn(
        'payload-richtext after:content-[""] after:block after:clear-both',
        {
          container: enableGutter,
          'max-w-none': !enableGutter,
          'md:prose-md prose mx-auto': enableProse,
        },
        className,
      )}
      {...rest}
    />
  );
}
