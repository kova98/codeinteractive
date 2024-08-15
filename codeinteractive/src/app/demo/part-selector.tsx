'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

const parts = [
  {
    value: 1,
    chapter: 1,
    label: '1. Benefits Of Unit Testing',
  },
  {
    value: 2,
    chapter: 1,
    label: '2. Unit Testing Best Practices',
  },
  {
    value: 3,
    chapter: 1,
    label: '3. Unit Testing Frameworks',
  },
  {
    value: 4,
    chapter: 1,
    label: '4. Unit Testing Tools',
  },
  {
    value: 5,
    chapter: 1,
    label: '5. Unit Testing Conclusion',
  },
];

export function PartSelector() {
  const [open, setOpen] = React.useState(false);
  const [part, setPart] = React.useState(1);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className=" justify-between">
          {part ? parts.find((framework) => framework.value === part)?.label : ''}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command>
          <CommandList>
            <CommandEmpty>No framework found.</CommandEmpty>
            <CommandGroup>
              {parts.map((part) => (
                <CommandItem
                  key={part.value}
                  value={part.value}
                  onSelect={(currentValue) => {
                    setPart(part.value);
                    setOpen(false);
                  }}
                >
                  <Check className={cn('mr-2 h-4 w-4', part === part.value ? 'opacity-100' : 'opacity-0')} />
                  {part.label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
