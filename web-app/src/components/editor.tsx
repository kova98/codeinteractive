'use client';

import dynamic from 'next/dynamic';
import axios from 'axios';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

async function complete(request) {
  const endPoint = 'http://localhost:5000/completion';
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  return await axios.post(endPoint, JSON.stringify(request), config);
}

const Editor = ({ initialCode, height }) => {
  const handleEditorDidMount = (editor, monaco) => {
    monaco.languages.register({ id: 'csharp' });
    monaco.languages.registerCompletionItemProvider('csharp', {
      triggerCharacters: ['.', ' '],
      provideCompletionItems: async (model, position, context, token) => {
        let suggestions = [];

        let request = {
          Code: model.getValue(),
          Position: model.getOffsetAt(position),
        };

        let result = await complete(request);
        for (let elem of result.data) {
          suggestions.push({
            label: {
              label: elem.suggestion,
              description: elem.description,
            },
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: elem.suggestion,
          });
        }
        return { suggestions: suggestions };
      },
    });

    monaco.languages.setLanguageConfiguration('csharp', {
      // Add language configuration, like brackets, auto-closing, etc.
    });
  };

  return (
    <MonacoEditor
      height={height}
      language="csharp"
      value={initialCode}
      theme="vs-dark"
      onMount={handleEditorDidMount}
    />
  );
};

export default Editor;
