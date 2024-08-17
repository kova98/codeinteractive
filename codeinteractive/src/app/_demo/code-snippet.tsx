'use client';

import * as React from 'react';
import SyntaxHighlighter from 'react-syntax-highlighter';
import { vs2015 } from 'react-syntax-highlighter/dist/esm/styles/hljs';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';

interface CodeSnippetProps {
  code: string;
}

export const CodeSnippet: React.FC<CodeSnippetProps> = ({ code, language = 'csharp' }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="relative my-5">
      <Button variant={'secondary'} onClick={copyToClipboard} className="absolute top-2 right-2">
        <Copy className="mr-2 h-4 w-4" />
        Copy
      </Button>
      <SyntaxHighlighter className="rounded-lg" language={language} style={vs2015}>
        {code}
      </SyntaxHighlighter>
    </div>
  );
};
