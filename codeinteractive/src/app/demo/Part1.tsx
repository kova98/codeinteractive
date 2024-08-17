'use client';

import * as React from 'react';
import { CodeSnippet } from '@/app/demo/code-snippet';

export const Part1: React.FC = () => {
  const codeSnippet = `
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

  return (
    <>
      <h2 className="text-3xl font-semibold tracking-tight">1. Benefits Of Unit Testing</h2>
      <p>
        Unit Tests are small, fast, automated tests that test specific behaviors in isolation. Unit Tests, among other
        things:
      </p>
      <ul className="list-disc ml-5 mt-3">
        <li>Improve the quality of your code</li>
        <li>Make refactoring easier</li>
        <li>Help you find bugs faster</li>
        <li>Help you write better code</li>
        <li>Help you understand your code better</li>
      </ul>
      <h2 className="pb-2 text-3xl font-semibold tracking-tight mt-5">Example project</h2>
      <p>Consider the following example of a simplified ASP.NET Core 7 application. This is what we will be testing!</p>
      <CodeSnippet code={codeSnippet} />
    </>
  );
};
