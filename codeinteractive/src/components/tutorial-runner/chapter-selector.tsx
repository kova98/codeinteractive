'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const chapters = [
  {
    value: 1,
    label: 'Chapter 1: Introduction',
  },
  {
    value: 2,
    label: 'Chapter 2: Getting Started',
  },
  {
    value: 3,
    label: 'Chapter 3: Basic Concepts',
  },
  {
    value: 4,
    label: 'Chapter 4: Advanced Topics',
  },
  {
    value: 5,
    label: 'Chapter 5: Conclusion',
  },
];

export function ChapterSelector() {
  const [open, setOpen] = React.useState(false);
  const [value, setChapter] = React.useState(1);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className=" justify-between">
          {value ? chapters.find((framework) => framework.value === value)?.label : ''}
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
                    setChapter(chapter.value);
                    setOpen(false);
                  }}
                >
                  <Check className={cn('mr-2 h-4 w-4', value === chapter.value ? 'opacity-100' : 'opacity-0')} />
                  {chapter.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
