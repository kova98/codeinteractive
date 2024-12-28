'use client';

import { ChapterPartSelector } from '@/components/tutorial-runner/chapter-part-selector';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  changeStep,
  ChangeStepRequest,
  run,
  RunCommandRequest,
  submitTest,
  SubmitTestRequest,
  SubmitTestResponse,
} from '@/lib/api-provider';
import { LoadingSpinner } from '@/components/loading-spinner';
import { TestResultDisplay } from '@/components/tutorial-runner/test-result-display';
import { Chapter, CheckType, Step } from '@/lib/models';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Fireworks from 'react-canvas-confetti/dist/presets/fireworks';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';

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
  const selectedStep =
    props.steps.find((p) => p.chapter == selectedChapter.value && p.part == partNum) ??
    firstPart(selectedChapter) ??
    props.steps[0];

  const [chapter, setChapter] = useState<Chapter>(selectedChapter);
  const [step, setStep] = useState<Step>(selectedStep);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canGoNext, setCanGoNext] = useState<boolean>(false);
  const [editorReady, setEditorReady] = useState<boolean>(false);
  const [submitResponse, setSubmitResponse] = useState<SubmitTestResponse | null>();
  const [content, setContent] = useState<string>('');
  const [nextButtonText, setNextButtonText] = useState<string>('Next Lesson');

  const { toast } = useToast();

  useEffect(() => {
    setCanGoNext(false);

    if (!props.user) {
      return;
    }

    if (!editorReady) {
      return;
    }

    const req: ChangeStepRequest = {
      courseId: 'testing-in-dotnet',
      courseStep: `${chapter.value}.${step.part}`,
      user: props.user!,
      openFile: step.openFile ?? lastOpenFile(props.steps.indexOf(step)),
    };

    setSubmitResponse(null);
    changeStep(req);
    renderStep();

    // change the current uri to include the chapter and part
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `?chapter=${step.chapter}&part=${step.part}`);
    }
  }, [step, props.user, editorReady, chapter]);

  useEffect(() => {
    const isLastStep = step.part === props.steps.filter((s) => s.chapter === step.chapter).length;
    if (!isLastStep) {
      setNextButtonText('Next Lesson');
      return;
    }

    const isLastChapter = chapter.value === props.chapters.length;
    if (isLastChapter) {
      setNextButtonText('Finish');
      return;
    }

    const nextChapter = props.chapters.find((c) => c.value === chapter.value + 1);
    const nextChapterTitle = `Chapter ${nextChapter?.value}: ${nextChapter?.label}`;
    setNextButtonText(nextChapter ? nextChapterTitle : 'Next Chapter');
  }, [step]);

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

  const submit = async () => {
    // For steps with no checks and nothing to submit, simply allow the user to proceed
    if (step.checks?.length == 0 && step.testProject?.length == 0) {
      setCanGoNext(true);
      setSubmitResponse({ success: true });
      celebrate();
      return;
    }

    setIsLoading(true);
    setSubmitResponse(null);

    const request: SubmitTestRequest = {
      part: step.part,
      chapter: step.chapter,
      courseId: 'testing-in-dotnet',
    };

    try {
      const result = await submitTest(request);
      setSubmitResponse(result);
      setIsLoading(false);
      setCanGoNext(result.success);

      if (result.success) {
        celebrate();
      } else {
        toast({
          variant: 'destructive',
          title: 'Try again!',
          description: [...new Set(result.errors ?? [])].join('\n'),
        });
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setIsLoading(false);
      toast({
        variant: 'destructive',
        title: 'An error occurred. Please refresh and try again. ',
      });
    }
  };

  const celebrate = () => {
    toast({
      variant: 'success',
      title: 'Well done!',
    });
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
    setSubmitResponse(null);
  };

  const renderStep = async () => {
    const res = await fetch(`/api/content?tutorial=${props.tutorial}&chapter=${chapter.value}&part=${step.part}`);
    const markdown = await res.text();
    setContent(markdown);
  };

  return (
    <div className={`h-[calc(100vh-3.5rem)] px-6`}>
      <ResizablePanelGroup direction="horizontal" className={'pt-4'}>
        <ResizablePanel className="col-span-1 flex flex-col">
          <ChapterPartSelector
            chapters={props.chapters}
            setChapter={setChapter}
            selectedChapter={chapter}
            allSteps={props.steps}
            setStep={setStep}
            selectedPart={step}
          />
          <div className="flex-grow overflow-y-auto pr-5 pb-16 no-scrollbar">
            <MarkdownRenderer markdown={content} />
          </div>
        </ResizablePanel>
        <ResizableHandle className={'border-0'} withHandle />
        {submitResponse?.success && <Fireworks autorun={{ speed: 3, duration: 3 }} />}
        <ResizablePanel className={'flex flex-col'}>
          <div className="flex flex-row justify-between w-full pb-3">
            <Button variant={canGoNext ? 'outline' : 'default'} onClick={submit} disabled={isLoading}>
              {!isLoading ? 'Submit' : <LoadingSpinner />}
            </Button>
            {submitResponse?.failedTests && <TestResultDisplay errors={submitResponse.failedTests} />}
            {canGoNext && (
              <Button onClick={goToNextStep} variant="default" className={'ml-auto'}>
                {nextButtonText}
              </Button>
            )}
            {!canGoNext && (
              <TooltipProvider>
                <Tooltip delayDuration={200}>
                  <TooltipTrigger asChild>
                    <span tabIndex={0}>
                      <Button disabled variant="outline">
                        {nextButtonText}
                      </Button>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent side={'left'}>
                    <p>Submit to continue to the next lesson</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          {editorReady && (
            <iframe
              src={props.codeServerUrl}
              width="100%"
              height="100%"
              sandbox="allow-same-origin allow-scripts"
            ></iframe>
          )}
          {!editorReady && (
            <div className={'h-full w-full flex items-center justify-center scale-150'}>
              <LoadingSpinner />
            </div>
          )}
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  );
};

export default TutorialRunner;
