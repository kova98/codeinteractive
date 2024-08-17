'use client';

import { ChapterSelector } from '@/app/_demo/chapter-selector';
import { PartSelector } from '@/app/_demo/part-selector';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { run } from '@/lib/api-provider';
import { useState, useEffect, useCallback } from 'react';
import Editor from '@/components/editor';
import { parts } from '@/app/_demo/parts';
import { cn } from '@/lib/utils';

const Demo: React.FC = () => {
  const [part, setPart] = useState<number>(parts[0].value); // Start with the first part
  const [output, setOutput] = useState<string>('');
  const [initialCode, setInitialCode] = useState<string>(parts[0].initialCode);
  const [editorHeight, setEditorHeight] = useState<string>('calc(100% - 100px)');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [color, setColor] = useState<string>('text-gray-300');
  const [canRun, setCanRun] = useState<boolean>(false);
  const [canGoNext, setCanGoNext] = useState<boolean>(true);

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

    setOutput('');
    setCanRun(part > 4);
    setCanGoNext(part < 5);
  }, [part]);

  const runCode = async () => {
    setIsLoading(true);
    if (part === 5) {
      setTimeout(() => {
        setOutput('Passed!  - Failed:     0, Passed:     1, Skipped:     0, Total:     1, Duration: < 1 ms');
        setColor('text-green-400');
        setIsLoading(false);
        setCanGoNext(true);
      }, 1300);

      return;
    }
    if (part === 6) {
      const err = `
Failed CarServiceTests.GetModels_Ford_ReturnsMustang [3 ms]
  Error Message:
    The collection was expected to contain a single element matching "Mustang", but it contained no matching elements.

Failed!  - Failed:     1, Passed:     0, Skipped:     0, Total:     1, Duration: < 1 ms
`;
      setTimeout(() => {
        setOutput(err);
        setColor('text-red-400');
        setIsLoading(false);
        setCanGoNext(true);
      }, 1300);

      return;
    }
    const codeText = document.querySelector('.monaco-scrollable-element')?.textContent || '';
    const result = await run(codeText);
    setOutput(result);
    setIsLoading(false);
    setColor('text-gray-300');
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
    <div className="grid grid-cols-2 h-screen p-5 gap-4">
      <div className="col-span-1 flex flex-col overflow-hidden">
        <div className="flex flex-wrap gap-3 mb-5">
          <ChapterSelector />
          <PartSelector part={part} setPart={setPart} />
        </div>
        <div className="flex-grow overflow-y-auto pr-5">{renderPart()}</div>
      </div>
      <div id="editor-container" className="col-span-1 flex flex-col h-full overflow-hidden">
        <div className="flex-grow rounded-t-md overflow-hidden">
          <Editor initialCode={initialCode} height={editorHeight} />
        </div>
        <ul
          id="output-container"
          className={cn('h-1/5 max-h-[30%] p-5 bg-[#1e1e1e] rounded-b-md overflow-y-auto', color)}
        >
          {output.split('\n').map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
        <div className="flex justify-between py-2">
          <Button variant="outline" onClick={runCode} disabled={!canRun}>
            {!isLoading ? (
              'Run Tests'
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                color="black"
                className={cn('animate-spin')}
              >
                <path d="M21 12a9 9 0 1 1-6.219-8.56" />
              </svg>
            )}
          </Button>
          <Button onClick={goToNextPart} disabled={!canGoNext}>
            {part === 6 && canGoNext ? 'Go to Chapter 2: Mocking Dependencies' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Demo;
