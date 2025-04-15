'use client';

import * as React from 'react';
import { ChevronDown, Slash } from 'lucide-react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Chapter, Step } from '@/lib/models';

export interface ChapterSelectorProps {
  chapters: Chapter[];
  selectedChapter: Chapter;
  setChapter: (chapter: Chapter) => void;
  allSteps: Step[];
  selectedPart: Step;
  setStep: (step: Step) => void;
}

export function ChapterPartSelector({
  chapters,
  setChapter,
  selectedChapter,
  setStep,
  allSteps,
  selectedPart,
}: ChapterSelectorProps) {
  const [steps, setSteps] = React.useState<Step[]>(allSteps.filter((p) => p.chapter === selectedChapter.number));

  React.useEffect(() => {
    setSteps(allSteps.filter((p) => p.chapter === selectedChapter.number));
  }, [selectedChapter, allSteps]);

  return (
    <Breadcrumb className={'pb-5'}>
      <BreadcrumbList>
        {/* Chapter Selector */}
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1">
              {selectedChapter.title}
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {chapters.map((chapter) => (
                <DropdownMenuItem
                  key={chapter.number}
                  onClick={() => {
                    setChapter(chapter);
                    setStep(allSteps.find((p) => p.chapter === chapter.number && p.part === 1) ?? allSteps[0]);
                  }}
                >
                  {chapter.number}. {chapter.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>

        <BreadcrumbSeparator>
          <Slash />
        </BreadcrumbSeparator>

        {/* Step Selector */}
        <BreadcrumbItem>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-1">
              {selectedPart ? steps.find((p) => p.id === selectedPart.id)?.label : ''}
              <ChevronDown />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {steps.map((step) => (
                <DropdownMenuItem
                  key={step.id}
                  onClick={() => {
                    setStep(step);
                  }}
                >
                  {step.chapter}.{step.part}. {step.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
}
