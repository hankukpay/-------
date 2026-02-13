import type { HtmlEmbed as HtmlEmbedBlockProps } from '@/payload-types';
import React from 'react';

export const HtmlEmbedBlock: React.FC<
  HtmlEmbedBlockProps & {
    className?: string;
  }
> = ({ html, className }) => {
  if (!html) return null;

  return <div className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
