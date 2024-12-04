'use client';

import { ChapterPartSelector } from '@/components/tutorial-runner/chapter-part-selector';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { changeStep, ChangeStepRequest, run, RunCommandRequest } from '@/lib/api-provider';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { LoadingSpinner } from '@/components/loading-spinner';
import { parseDotNetTestOutput, StatusDisplay, TestResult } from '@/components/tutorial-runner/status-display';
import { Chapter, Step } from '@/lib/models';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { useSearchParams } from 'next/navigation';

interface TutorialRunnerProps {
  tutorial: string;
  steps: Step[];
  chapters: Chapter[];
  user: string;
  codeServerUrl: string;
}

const TutorialRunner = (props: TutorialRunnerProps) => {
  const urlParams = useSearchParams();
  const chapterNum = parseInt(urlParams.get('chapter') ?? '1');
  const partNum = parseInt(urlParams.get('part') ?? '1');

  const firstPart = (chapter: Chapter) => props.steps.find((x) => x.chapter === chapter.value && x.part === 1);

  const selectedChapter = props.chapters.find((c) => c.value == chapterNum) ?? props.chapters[0];
  const selectedStep = props.steps.find((p) => p.part == partNum) ?? firstPart(selectedChapter) ?? props.steps[0];

  const [chapter, setChapter] = useState<Chapter>(selectedChapter);
  const [step, setStep] = useState<Step>(selectedStep);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canRun, setCanRun] = useState<boolean>(false);
  const [canGoNext, setCanGoNext] = useState<boolean>(true);
  const [editorReady, setEditorReady] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<TestResult | null>();
  const [content, setContent] = useState<string>('');
  const [steps, setSteps] = useState<Step[]>(props.steps);

  useEffect(() => {
    setCanRun(step.canRun);

    if (!props.user) {
      return;
    }

    if (!editorReady) {
      return;
    }

    setSteps(props.steps.filter((p) => p.chapter === chapter.value));
    const req: ChangeStepRequest = {
      courseId: 'testing-in-dotnet',
      courseStep: `${chapter.value}.${step.part}`,
      user: props.user!,
      openFile: step.openFile ?? lastOpenFile(props.steps.indexOf(step)),
    };

    changeStep(req);
    renderStep();

    // change the current uri to include the chapter and part
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `?chapter=${step.chapter}&part=${step.part}`);
    }
  }, [step, props.user, editorReady, chapter]);

  useEffect(() => {
    setupEditor();
  }, []);

  async function setupEditor() {
    const response = await fetch('/api/check-cs?username=' + props.user);
    setEditorReady(true);
  }

  function lastOpenFile(startIndex: number): string {
    const previousParts = props.steps.slice(0, startIndex).reverse();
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
      user: props.user!,
      command: ['dotnet', 'test'],
    };
    const result = await run(request);
    const parsed = parseDotNetTestOutput(result);
    setTestResult(parsed);
    setIsLoading(false);
  };

  const goToNextStep = () => {
    const nextStep = props.steps.find((x) => x.chapter === step.chapter && x.part === step.part + 1);
    if (!nextStep) {
      const nextChapter = props.chapters.find((x) => x.value === chapter.value + 1);
      if (!nextChapter) {
        return;
      }

      setChapter(nextChapter);
      const nextStep = props.steps.find((x) => x.chapter === nextChapter.value && x.part === 1);
      setStep(nextStep ?? step);

      return;
    }

    setStep(nextStep);
  };

  const renderStep = async () => {
    const res = await fetch(`/api/content?tutorial=${props.tutorial}&chapter=${chapter.value}&part=${step.part}`);
    const markdown = await res.text();
    setContent(markdown);
  };

  let editor = (
    <div id="editor-container" className="col-span-1 flex flex-col h-auto overflow-hidden">
      <iframe src={props.codeServerUrl} width="100%" height="100%" sandbox="allow-same-origin allow-scripts"></iframe>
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
        <Button onClick={goToNextStep} disabled={!canGoNext}>
          Next
        </Button>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-2 h-[calc(100vh-3.5rem)] p-5 gap-4">
      <div className="col-span-1 flex flex-col overflow-hidden">
        <ChapterPartSelector
          chapters={props.chapters}
          setChapter={setChapter}
          selectedChapter={chapter}
          allSteps={props.steps}
          setStep={setStep}
          selectedPart={step}
        />
        <div className="flex-grow overflow-y-auto pr-5">
          <MarkdownRenderer markdown={content} />
        </div>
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
