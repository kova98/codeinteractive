'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Copy } from 'lucide-react';

interface CodeSnippetProps {
  code: string;
}

export const CodeSnippet: React.FC<CodeSnippetProps> = ({ code }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(code);
  };

  return (
    <div className="relative bg-gray-800 p-4 rounded-md mt-4">
      <pre className="text-white whitespace-pre-wrap">{code}</pre>
      <Button variant={'outline'} onClick={copyToClipboard} className="absolute top-2 right-2">
        <Copy className="mr-2 h-4 w-4" />
        Copy
      </Button>
    </div>
  );
};
