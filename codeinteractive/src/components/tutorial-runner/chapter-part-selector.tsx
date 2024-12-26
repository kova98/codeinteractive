'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Chapter, Step } from '@/lib/models';

export interface ChapterSelectorProps {
  chapters: Chapter[];
  selectedChapter: Chapter;
  setChapter: (step: Chapter) => void;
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
  const [chapOpen, chapSetOpen] = React.useState(false);
  const [partOpen, partSetOpen] = React.useState(false);

  const [steps, setSteps] = React.useState<Step[]>(allSteps.filter((p) => p.chapter === selectedChapter.value));

  return (
    <div className="flex flex-wrap gap-3 mb-5 w-full">
      {/* Chapter Selector */}

      <Popover open={chapOpen} onOpenChange={chapSetOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={chapOpen} className=" justify-between">
            {selectedChapter.label}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="p-0">
          <Command>
            <CommandList>
              <CommandEmpty>No framework found.</CommandEmpty>
              <CommandGroup>
                {chapters.map((chapter) => (
                  <CommandItem
                    key={chapter.value}
                    value={chapter.value.toString()}
                    onSelect={(currentValue) => {
                      chapSetOpen(false);
                      setChapter(chapter);
                      setStep(allSteps.find((p) => p.chapter === chapter.value && p.part === 1) ?? allSteps[0]);
                      setSteps(allSteps.filter((p) => p.chapter === chapter.value));
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        chapter.value === selectedChapter.value ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {chapter.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Part Selector */}

      <Popover open={partOpen} onOpenChange={partSetOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" role="combobox" aria-expanded={chapOpen} className=" justify-between">
            {selectedPart ? allSteps.find((p) => p.id === selectedPart.id)?.label : ''}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className=" p-0">
          <Command>
            <CommandList>
              <CommandGroup>
                {steps.map((step) => (
                  <CommandItem
                    key={step.id}
                    value={step.id.toString()}
                    onSelect={(currentValue) => {
                      partSetOpen(false);
                      setStep(step);
                    }}
                  >
                    {/* TODO: enable check based on step completed */}
                    {/*<Check className={cn('mr-2 h-4 w-4', part.value === part.value ? 'opacity-100' : 'opacity-0')} />*/}
                    {step.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
}
