'use client';

import { ChapterPartSelector } from '@/components/tutorial-runner/chapter-part-selector';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { changeStep, ChangeStepRequest, run, RunCommandRequest } from '@/lib/api-provider';
import { LoadingSpinner } from '@/components/loading-spinner';
import {
  parseDotNetTestOutput,
  StatusDisplay,
  SubmitResult,
  TestResult,
} from '@/components/tutorial-runner/status-display';
import { Chapter, CheckType, Step } from '@/lib/models';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { useSearchParams } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Fireworks from 'react-canvas-confetti/dist/presets/fireworks';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>();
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

    setSubmitResult(null);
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

    const nextChapterTitle = props.chapters.find((c) => c.value === chapter.value + 1)?.label;
    setNextButtonText(nextChapterTitle ?? 'Next Chapter');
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
    if (step.checks?.length == 0 && step.submitCmd?.length == 0) {
      setCanGoNext(true);
      setSubmitResult({ success: true, errors: [] });
      celebrate();
      return;
    }

    setIsLoading(true);
    setSubmitResult(null);

    const request: RunCommandRequest = {
      courseId: 'testing-in-dotnet',
      user: props.user!,
      command: step.submitCmd ?? [],
    };
    const output = await run(request);

    try {
      const response = await run(request);
      if (typeof response === 'object' && response.error) {
        console.log(response.error);
        return;
      }

      const result = validateStep(output);
      setSubmitResult(result);
      setIsLoading(false);
      setCanGoNext(result.success);

      if (result.success) {
        celebrate();
      } else {
        toast({
          variant: 'destructive',
          title: 'Try again!',
          description: result.errors.join('\n'),
        });
      }
    } catch (err) {
      console.error('Unexpected error:', err);
    }
  };

  const celebrate = () => {
    toast({
      variant: 'success',
      title: 'Well done!',
    });
  };

  const validateStep = (output) => {
    const result: SubmitResult = {
      success: true,
      errors: [],
    };

    for (const check of step.checks.filter((c) => c.type === CheckType.OutputContains)) {
      const passed = output.includes(check.value!);
      if (!passed) {
        const message = check.message ?? `Expected output to contain: ${check.value}`;
        result.errors.push(message);
        result.success = result.errors.length === 0;

        // Return early. We don't want to show anything else if the basic check has failed
        return result;
      }
    }

    if (step.checks.filter((c) => c.type === CheckType.TestPasses).length > 0) {
      result.testResult = parseDotNetTestOutput(output);
      if (result.testResult?.status !== 'Passed') {
        result.errors.push('Expected tests to pass. Check the details.');
      }
    }

    result.success = result.errors.length === 0;

    return result;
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
    setSubmitResult(null);
  };

  const renderStep = async () => {
    const res = await fetch(`/api/content?tutorial=${props.tutorial}&chapter=${chapter.value}&part=${step.part}`);
    const markdown = await res.text();
    setContent(markdown);
  };

  let editor = (
    <div id="editor-container" className="col-span-1 flex flex-col h-auto overflow-hidden">
      <div className="flex justify-between py-2">
        <Button variant={canGoNext ? 'outline' : 'default'} onClick={submit} disabled={isLoading}>
          {!isLoading ? 'Submit' : <LoadingSpinner />}
        </Button>
        {submitResult && <StatusDisplay testResult={submitResult!.testResult ?? null} />}
        {canGoNext && (
          <Button onClick={goToNextStep} variant="default">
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
      <iframe src={props.codeServerUrl} width="100%" height="100%" sandbox="allow-same-origin allow-scripts"></iframe>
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
      {submitResult?.success && <Fireworks autorun={{ speed: 3, duration: 3 }} />}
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
