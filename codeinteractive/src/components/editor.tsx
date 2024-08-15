'use client';

import dynamic from 'next/dynamic';
import { useState } from 'react';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

const Editor = ({ initialCode, language }) => {
  const [code, setCode] = useState(initialCode);

  return (
    <MonacoEditor
      height="100%"
      language={'csharp'}
      value={code}
      onChange={(newValue) => setCode(newValue)}
      theme="vs-dark"
      options={{ minimap: { enabled: false } }}
    />
  );
};

export default Editor;
