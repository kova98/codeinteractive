'use client';

import * as React from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Part } from '@/lib/part';

export interface PartSelectorProps {
  parts: Part[];
  selectedPart: Part;
  setPart: (part: Part) => void;
}

export function PartSelector({ parts, selectedPart, setPart }: PartSelectorProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" role="combobox" aria-expanded={open} className=" justify-between">
          {selectedPart ? parts.find((p) => p.value === selectedPart.value)?.label : ''}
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
                  value={part.value.toString()}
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
