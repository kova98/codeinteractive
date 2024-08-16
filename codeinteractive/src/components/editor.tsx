'use client';

import dynamic from 'next/dynamic';
import axios from 'axios';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), { ssr: false });

async function sendRequest(type, request) {
  let endPoint = 'http://localhost:5280';
  switch (type) {
    case 'complete':
      endPoint += '/completion/complete';
      break;
    case 'signature':
      endPoint += '/completion/signature';
      break;
    case 'hover':
      endPoint += '/completion/hover';
      break;
    case 'codeCheck':
      endPoint += '/completion/codeCheck';
      break;
  }
  return await axios.post(endPoint, JSON.stringify(request));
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

        let resultQ = await sendRequest('complete', request);
        console.log(resultQ);
        for (let elem of resultQ.data) {
          suggestions.push({
            label: {
              label: elem.Suggestion,
              description: elem.Description,
            },
            kind: monaco.languages.CompletionItemKind.Function,
            insertText: elem.Suggestion,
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
    <MonacoEditor height="100%" language="csharp" value={initialCode} theme="vs-dark" onMount={handleEditorDidMount} />
  );
};

export default Editor;
