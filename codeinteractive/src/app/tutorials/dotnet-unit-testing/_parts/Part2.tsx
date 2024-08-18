'use client';

import * as React from 'react';
import { TypographyH2, TypographyInlineCode, TypographyP } from '@/components/typography-components';
import { CodeSnippet } from '@/components/tutorial-runner/code-snippet';

export const Part2: React.FC = () => {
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
}`.trim();

  return (
    <div>
      <TypographyH2>Example Project</TypographyH2>
      <TypographyP>Consider the following example of a simple Car Service:</TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>
        The service has a single method, <TypographyInlineCode>GetModels</TypographyInlineCode>, which returns an array
        of models for a given car make.
      </TypographyP>
      <TypographyP>This is what we will be testing.</TypographyP>
    </div>
  );
};
