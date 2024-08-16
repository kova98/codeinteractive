'use client';

import { ChapterSelector } from '@/app/demo/chapter-selector';
import { PartSelector } from '@/app/demo/part-selector';
import * as React from 'react';
import dynamic from 'next/dynamic';
import { Button } from '@/components/ui/button';
import { run } from '@/lib/api-provider';
import { useEffect } from 'react';
import Editor from '@/components/editor';

export default function Demo() {
  const [part, setPart] = React.useState(1);
  const [output, setOutput] = React.useState('');
  // const Editor = dynamic(() => import('@/components/editor'), { ssr: false });
  const initialCode = `
  public class CarService
  {  
    public string[] GetModels(string make) => make switch
    {
      "Honda" => new[] { "Civic", "Accord", "CR-V" },
      "Tesla" => new[] { "Model S", "Model Y" },
      "Ford" => new[] { "Mustang" },
      _ => throw new ArgumentException("Invalid car make", nameof(make))
    };
  }
  `;
  async function runCode(e) {
    const codeText = document.querySelector('.monaco-scrollable-element').textContent;

    // const model = this.refs.monaco.editor.getModel();
    // const value = model.getValue();
    const result = await run(codeText);
    setOutput(result);
  }

  return (
    <>
      <div className={'grid grid-cols-2 h-screen p-5'}>
        <div className={'col-span-1  flex-col'}>
          <div className={'flex flex-wrap gap-3'}>
            <ChapterSelector />
            <PartSelector part={part} setPart={setPart} />
          </div>
          <div className={'pr-5 py-5'}>
            {part == 1 && (
              <>
                <h2 className="text-3xl font-semibold tracking-tight">Introduction</h2>

                <p className="leading-7 [&:not(:first-child)]:mt-6">
                  In this chapter, we will cover the basics and set you up for a road to simpler, cleaner, and more
                  maintainable code in .NET using xUnit.
                </p>
                <h2 className="pb-2 text-3xl font-semibold tracking-tight mt-5">Benefits of unit testing</h2>
                <p>
                  Unit Tests are small, fast, automated tests that test specific behaviors in isolation. Unit Tests,
                  among other things:
                </p>
                <ul className="list-disc ml-5 mt-3">
                  <li>Improve the quality of your code</li>
                  <li>Make refactoring easier</li>
                  <li>Help you find bugs faster</li>
                  <li>Help you write better code</li>
                  <li>Help you understand your code better</li>
                </ul>
                <h2 className="pb-2 text-3xl font-semibold tracking-tight mt-5">Example project</h2>
                <p>
                  Consider the following example of a simplified ASP.NET Core 7 application. This is what we will be
                  testing!
                </p>
              </>
            )}
          </div>
        </div>
        <div className={'col-span-1 bg-gray-100'}>
          <Editor initialCode={initialCode} />
          <ul>
            {output.split('\n').map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>
          <div className={'flex flex-row'}>
            <Button onClick={runCode}>Run</Button>
          </div>
        </div>
      </div>
    </>
  );
}
