'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Step } from '@/lib/models';

export interface PartSelectorProps {
  parts: Step[];
  selectedPart: Step;
  setPart: (part: Step) => void;
}

export function PartSelector({ parts, selectedPart, setPart }: PartSelectorProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className=" justify-between">
          {selectedPart ? parts.find((p) => p.id === selectedPart.id)?.label : ''}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className=" p-0">
        <Command>
          <CommandList>
            <CommandGroup>
              {parts.map((part) => (
                <CommandItem
                  key={part.id}
                  value={part.id.toString()}
                  onSelect={(currentValue) => {
                    setPart(part);
                    setOpen(false);
                  }}
                >
                  {/* TODO: enable check based on step completed */}
                  {/*<Check className={cn('mr-2 h-4 w-4', part.value === part.value ? 'opacity-100' : 'opacity-0')} />*/}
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
