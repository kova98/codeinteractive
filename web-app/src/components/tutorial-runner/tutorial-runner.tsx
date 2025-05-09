'use client';

import { ChapterPartSelector } from '@/components/tutorial-runner/chapter-part-selector';
import * as React from 'react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { changeStep, ChangeStepRequest, submitTest, SubmitTestRequest, SubmitTestResponse } from '@/lib/api-provider';
import { LoadingSpinner } from '@/components/loading-spinner';
import { TestResultDisplay } from '@/components/tutorial-runner/test-result-display';
import { Chapter, Step } from '@/lib/models';
import { MarkdownRenderer } from '@/components/markdown-renderer';
import { useSearchParams, useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import Fireworks from 'react-canvas-confetti/dist/presets/fireworks';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import posthog from 'posthog-js';
import { NotifyDialog } from '@/components/notify-dialog';

interface TutorialRunnerProps {
  tutorial: string;
  steps: Step[];
  chapters: Chapter[];
  user: string;
  userEmail: string;
  codeServerUrl: string;
}
export default function TutorialRunner({
  tutorial,
  steps,
  chapters,
  user,
  userEmail,
  codeServerUrl,
}: TutorialRunnerProps) {
  const urlParams = useSearchParams();
  const router = useRouter();
  const chapterNum = parseInt(urlParams.get('chapter') ?? '1');
  const partNum = parseInt(urlParams.get('part') ?? '1');
  const firstPart = (chapter: Chapter) => steps.find((x) => x.chapter === chapter.number && x.part === 1);
  const selectedChapter = chapters.find((c) => c.number == chapterNum) ?? chapters[0];
  const selectedStep =
    steps.find((p) => p.chapter == selectedChapter.number && p.part == partNum) ??
    firstPart(selectedChapter) ??
    steps[0];

  const [chapter, setChapter] = useState<Chapter>(selectedChapter);
  const [step, setStep] = useState<Step>(selectedStep);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canGoNext, setCanGoNext] = useState<boolean>(false);
  const [submitResponse, setSubmitResponse] = useState<SubmitTestResponse | null>();
  const [nextButtonText, setNextButtonText] = useState<string>('Next Lesson');
  const [dialogOpen, setDialogOpen] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    setCanGoNext(false);

    if (!user) {
      return;
    }

    const req: ChangeStepRequest = {
      courseId: step.tutorialId,
      courseStep: `${chapter.number}.${step.part}`,
      user: user!,
      openFile: step.openFile ?? lastOpenFile(steps.indexOf(step)),
    };

    setSubmitResponse(null);
    changeStep(req);

    // change the current uri to include the chapter and part
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', `?chapter=${step.chapter}&part=${step.part}`);
    }

    if (chapter.number == 2 && step.part == 1) {
      posthog.capture('chapter1_finished', {
        tutorialId: tutorial,
        userEmail: userEmail,
      });
    }
  }, [step, user, chapter]);

  useEffect(() => {
    const isLastStep = step.part === steps.filter((s) => s.chapter === step.chapter).length;
    if (!isLastStep) {
      setNextButtonText('Next Lesson');
      return;
    }

    const isLastChapter = chapter.number === chapters.length;
    if (isLastChapter) {
      setNextButtonText(tutorial === 'demo' ? 'Explore More Courses' : 'Finish');
      return;
    }

    const nextChapter = chapters.find((c) => c.number === chapter.number + 1);
    const nextChapterTitle = `Chapter ${nextChapter?.number}: ${nextChapter?.title}`;
    setNextButtonText(nextChapter ? nextChapterTitle : 'Next Chapter');
  }, [step, tutorial]);

  function lastOpenFile(startIndex: number): string {
    const previousParts = steps.slice(0, startIndex).reverse();
    for (const part of previousParts) {
      if (part.openFile) {
        return part.openFile;
      }
    }
    return '';
  }

  function comingSoon() {
    posthog.capture('chapter1_finished', {
      tutorialId: tutorial,
      userEmail: userEmail,
    });
    setDialogOpen(true);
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
      courseId: step.tutorialId,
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
          description: Array.from(new Set(result.errors ?? [])).join('\n'),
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
    const nextStep = steps.find((x) => x.chapter === step.chapter && x.part === step.part + 1);
    if (!nextStep) {
      const nextChapter = chapters.find((x) => x.number === chapter.number + 1);
      if (!nextChapter) {
        if (tutorial === 'demo') {
          router.push('/tutorials');
          return;
        }
        comingSoon();
        return;
      }

      setChapter(nextChapter);
      const nextStep = steps.find((x) => x.chapter === nextChapter.number && x.part === 1);
      if (!nextStep) {
        comingSoon();
        return;
      }

      setStep(nextStep);

      return;
    }

    setStep(nextStep);
    setSubmitResponse(null);
  };

  return (
    <div className={`h-[calc(100vh-3.5rem)] px-6`}>
      <ResizablePanelGroup direction="horizontal" className={'pt-4'}>
        <ResizablePanel className="col-span-1 flex flex-col">
          <ChapterPartSelector
            chapters={chapters}
            setChapter={setChapter}
            selectedChapter={chapter}
            allSteps={steps}
            setStep={setStep}
            selectedPart={step}
          />
          <div className="flex-grow overflow-y-auto pr-5 pb-16 no-scrollbar">
            <MarkdownRenderer markdown={step.markdown} />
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

          <iframe
            src={codeServerUrl}
            width="100%"
            height="100%"
            sandbox="allow-same-origin allow-scripts"
            className="w-full h-full"
            allow="clipboard-read; clipboard-write"
          />
        </ResizablePanel>
      </ResizablePanelGroup>
      <NotifyDialog
        setOpen={setDialogOpen}
        open={dialogOpen}
        userEmail={userEmail}
        tutorialId={tutorial}
        description="The next chapter is currently in development. Would you like to be notified when it's ready?"
        successMessage="We'll notify you when the next chapter becomes available."
        notifyEvent="chapter2_notification_requested"
      />
    </div>
  );
}
