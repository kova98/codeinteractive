'use client';

import { ChapterSelector } from '@/app/demo/chapter-selector';
import { PartSelector } from '@/app/demo/part-selector';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { run } from '@/lib/api-provider';
import { useState, useEffect, useCallback } from 'react';
import Editor from '@/components/editor';
import { parts } from '@/app/demo/parts';
import { ChevronRight } from 'lucide-react';
// Import other parts as needed

const Demo: React.FC = () => {
  const [part, setPart] = useState<number>(parts[0].value); // Start with the first part
  const [output, setOutput] = useState<string>('');
  const [initialCode, setInitialCode] = useState<string>(parts[0].initialCode);

  const [editorHeight, setEditorHeight] = useState<string>('calc(100% - 100px)');

  const calculateEditorHeight = useCallback(() => {
    const outputHeight = document.getElementById('output-container')?.offsetHeight || 0;
    const containerHeight = document.getElementById('editor-container')?.offsetHeight || 0;
    const newEditorHeight = containerHeight - outputHeight;
    setEditorHeight(`${newEditorHeight}px`);
  }, []);

  useEffect(() => {
    calculateEditorHeight();
    window.addEventListener('resize', calculateEditorHeight);
    return () => {
      window.removeEventListener('resize', calculateEditorHeight);
    };
  }, [calculateEditorHeight]);

  useEffect(() => {
    setInitialCode(parts.find((p) => p.value === part)?.initialCode || '');
  }, [part]);

  const runCode = async () => {
    const codeText = document.querySelector('.monaco-scrollable-element')?.textContent || '';
    const result = await run(codeText);
    setOutput(result);
  };

  const goToNextPart = () => {
    const nextPartIndex = parts.findIndex((p) => p.value === part) + 1;
    if (nextPartIndex < parts.length) {
      setPart(parts[nextPartIndex].value);
    }
  };

  const renderPart = () => {
    return parts.find((p) => p.value === part)?.comp;
  };

  function getPartLabel(number: number) {
    const label = parts.find((p) => p.value === number)?.label;
    const trimmed = label?.replace(/^[0-9.]+/, '');
    return trimmed;
  }

  return (
    <div className="grid grid-cols-2 h-screen p-5">
      <div className="col-span-1 flex-col">
        <div className="flex flex-wrap gap-3">
          <ChapterSelector />
          <PartSelector part={part} setPart={setPart} />
        </div>
        <div className="pr-5 py-5 h-[calc(100%-100px)] overflow-y-auto">{renderPart()}</div>
      </div>
      <div id="editor-container" className="col-span-1 flex flex-col h-full">
        <div className="flex-grow rounded-t-md overflow-hidden">
          <Editor initialCode={initialCode} height={editorHeight} />
        </div>
        <ul id="output-container" className="h-1/5 bg-[#1e1e1e] rounded-b-md text-gray-300 overflow-y-auto">
          {output.split('\n').map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
        <div className="flex justify-between py-2">
          <Button variant="outline" onClick={runCode}>
            Run
          </Button>
          <Button onClick={goToNextPart} disabled={part >= parts.length}>
            Next
            {/*{getPartLabel(part + 1)}*/}
            {/*<ChevronRight className="h-4 w-4 ml-1" />*/}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Demo;
