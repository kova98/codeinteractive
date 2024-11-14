'use client';

import { ChapterSelector } from '@/components/tutorial-runner/chapter-selector';
import { PartSelector } from '@/components/tutorial-runner/part-selector';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { changeStep, ChangeStepRequest, run, RunCommandRequest } from '@/lib/api-provider';
import { useState, useEffect, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { Part } from '@/lib/part';
import { LoadingSpinner } from '@/components/loading-spinner';
import { parseDotNetTestOutput, StatusDisplay, TestResult } from '@/components/tutorial-runner/status-display';

const TutorialRunner: React.FC = ({
  parts,
  user,
  codeServerUrl,
}: {
  parts: Part[];
  user: string;
  codeServerUrl: string;
}) => {
  const [part, setPart] = useState<Part>(parts[0]); // Start with the first part
  const [output, setOutput] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canRun, setCanRun] = useState<boolean>(false);
  const [canGoNext, setCanGoNext] = useState<boolean>(true);
  const [editorReady, setEditorReady] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<TestResult | null>();
  useEffect(() => {
    setOutput('');
    setCanRun(part.canRun);

    if (!user) {
      return;
    }

    const req: ChangeStepRequest = {
      courseId: 'testing-in-dotnet',
      courseStep: `${part.chapter}.${part.value}`,
      user: user!,
      openFile: part.openFile ?? lastOpenFile(parts.indexOf(part)),
    };

    changeStep(req);
  }, [part, user]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch('/api/check-cs?username=' + user);
        const data = await response.json();

        if (data.available) {
          setEditorReady(true);
          clearInterval(interval); // Stop polling once it's ready
        } else {
          setEditorReady(false);
        }
      } catch (error) {
        console.error('Error checking code server:', error);
        setEditorReady(false);
      }
    }, 1000); // Poll every second

    // Cleanup the interval when the component is unmounted
    return () => clearInterval(interval);
  }, []);

  function lastOpenFile(startIndex: number): string {
    const previousParts = parts.slice(0, startIndex).reverse();
    for (const part of previousParts) {
      if (part.openFile) {
        return part.openFile;
      }
    }
    return '';
  }

  const runCode = async () => {
    setIsLoading(true);
    setTestResult(null);
    const request: RunCommandRequest = {
      courseId: 'testing-in-dotnet',
      user: user!,
      command: ['dotnet', 'test'],
    };
    const result = await run(request);
    const parsed = parseDotNetTestOutput(result);
    setTestResult(parsed);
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

  let editor = (
    <div id="editor-container" className="col-span-1 flex flex-col h-[calc(100%-56px)] overflow-hidden">
      <iframe src={codeServerUrl} width="100%" height="100%" sandbox="allow-same-origin allow-scripts"></iframe>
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
        {testResult && <StatusDisplay testResult={testResult!} />}
        <Button onClick={goToNextPart} disabled={!canGoNext}>
          Next
        </Button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-2 h-screen p-5 gap-4">
      <div className="col-span-1 flex flex-col overflow-hidden">
        <div className="flex flex-wrap gap-3 mb-5">
          <ChapterSelector />
          <PartSelector selectedPart={part} setPart={setPart} parts={parts} />
        </div>
        <div className="flex-grow overflow-y-auto pr-5">{renderPart()}</div>
      </div>
      {editorReady && editor}
      {!editorReady && (
        <div className={'m-auto scale-150'}>
          <LoadingSpinner className={'m-auto '} />
        </div>
      )}
    </div>
  );
};

export default TutorialRunner;
