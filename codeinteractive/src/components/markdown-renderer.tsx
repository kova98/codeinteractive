import React from 'react';
import ReactMarkdown from 'react-markdown';

import {
  TypographyH2,
  TypographyH3,
  TypographyP,
  TypographyList,
  TypographyH4,
  TypographyH1,
} from '@/components/typography-components';

const markdownComponents = {
  h1: TypographyH1,
  h2: TypographyH2,
  h3: TypographyH3,
  h4: TypographyH4,
  p: TypographyP,
  ul: ({ children }) => <TypographyList>{children}</TypographyList>,
};

interface MarkdownRendererProps {
  markdown: string;
}

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ markdown }) => {
  return <ReactMarkdown components={markdownComponents}>{markdown}</ReactMarkdown>;
};
