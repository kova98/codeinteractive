'use client';

import dynamic from 'next/dynamic';
import axios from 'axios';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

async function sendRequest(type, request) {
  let endPoint = 'http://localhost:5000';
  switch (type) {
    case 'complete':
      endPoint += '/completion';
      break;
    case 'signature':
      endPoint += 'signature';
      break;
    case 'hover':
      endPoint += 'hover';
      break;
    case 'codeCheck':
      endPoint += 'codeCheck';
      break;
  }
  const config = {
    headers: {
      'Content-Type': 'application/json',
    },
  };
  return await axios.post(endPoint, JSON.stringify(request), config);
}

const setupCSharpLanguage = () => {
  // Optionally add auto-completion, hover, and other language features.
};

const Editor = ({ initialCode }) => {
  const handleEditorDidMount = (editor, monaco) => {
    monaco.languages.register({ id: 'csharp' });
    console.log('test');
    monaco.languages.registerCompletionItemProvider('csharp', {
      triggerCharacters: ['.', ' '],
      provideCompletionItems: async (model, position, context, token) => {
        console.log('model', model);
        let suggestions = [];

        let request = {
          Code: model.getValue(),
          Position: model.getOffsetAt(position),
        };

        let result = await sendRequest('complete', request);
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
        console.log(suggestions);
        return { suggestions: suggestions };
      },
    });

    monaco.languages.setLanguageConfiguration('csharp', {
      // Add language configuration, like brackets, auto-closing, etc.
    });
  };

  return (
    <MonacoEditor height="100%" language="csharp" value={initialCode} theme="vs-dark" onMount={handleEditorDidMount} />
  );
};

export default Editor;
