'use client';

import { ChapterSelector } from '@/components/tutorial-runner/chapter-selector';
import { PartSelector } from '@/components/tutorial-runner/part-selector';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { changeStep, ChangeStepRequest, run, RunCommandRequest } from '@/lib/api-provider';
import { useState, useEffect, useCallback } from 'react';
import Editor from '@/components/editor';
import { cn } from '@/lib/utils';
import { Part } from '@/lib/part';

const TutorialRunner: React.FC = ({ parts }: { parts: Part[] }) => {
  const [part, setPart] = useState<Part>(parts[0]); // Start with the first part
  const [output, setOutput] = useState<string>('');
  const [initialCode, setInitialCode] = useState<string>(parts[0].initialCode);
  const [editorHeight, setEditorHeight] = useState<string>('calc(100% - 100px)');
  const [isLoading, setIsLoading] = useState<boolean>(false);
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
    setInitialCode(parts.find((p) => p.value === part.value)?.initialCode || '');

    setOutput('');
    setCanRun(part.canRun);

    const req: ChangeStepRequest = {
      courseId: 'testing-in-dotnet',
      courseStep: `${part.chapter}.${part.value}`,
      user: 'codeinteractive',
      openFile: 'CarServiceTests.cs',
    };

    changeStep(req);
  }, [part]);

  const runCode = async () => {
    setIsLoading(true);
    const codeText = document.querySelector('.monaco-scrollable-element')?.textContent || '';
    const request: RunCommandRequest = {
      courseId: 'testing-in-dotnet',
      user: 'codeinteractive',
      command: ['dotnet', 'test'],
    };
    const result = await run(request);
    setOutput(result);
    setIsLoading(false);
  };

  const goToNextPart = () => {
    const nextPartIndex = parts.findIndex((p) => p.value === part.value) + 1;
    if (nextPartIndex < parts.length) {
      setPart(parts[nextPartIndex]);
    }
  };

  const renderPart = () => {
    return parts.find((p) => p.value === part.value)?.comp;
  };

  return (
    <div className="grid grid-cols-2 h-screen p-5 gap-4">
      <div className="col-span-1 flex flex-col overflow-hidden">
        <div className="flex flex-wrap gap-3 mb-5">
          <ChapterSelector />
          <PartSelector selectedPart={part} setPart={setPart} parts={parts} />
        </div>
        <div className="flex-grow overflow-y-auto pr-5">{renderPart()}</div>
      </div>
      <div id="editor-container" className="col-span-1 flex flex-col h-full overflow-hidden">
        <iframe
          src="http://127.0.0.1:8080/"
          width="100%"
          height="100%"
          sandbox="allow-same-origin allow-scripts"
        ></iframe>
        <ul
          id="output-container"
          className={cn('h-1/5 max-h-[30%] p-5 bg-[#1e1e1e] rounded-b-md overflow-y-auto text-white')}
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
            Next
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TutorialRunner;
