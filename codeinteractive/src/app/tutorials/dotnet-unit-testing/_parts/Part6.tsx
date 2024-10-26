'use client';

import * as React from 'react';
import { TypographyH2, TypographyP } from '@/components/typography-components';
import { CodeSnippet } from '@/components/tutorial-runner/code-snippet';

export const Part6: React.FC = () => {
  const codeSnippet = `
public string[] GetModels(string make) => make switch
{
  "Honda" => new[] { "Civic", "Accord", "CR-V" },
  "Tesla" => new[] { "Model S", "Model Y" },
  "Ford" => new[] { "Mustnag" }, // Typo introduced
  "Skoda" => new[] { "Fabia", "Octavia" },
  _ => throw new ArgumentException("Invalid car make", nameof(make))
};`.trim();

  return (
    <div>
      <TypographyH2>Detecting Regressions</TypographyH2>
      <TypographyP>
        The main purpose of automated testing is to make sure we don’t introduce any regressions when developing new
        features. Let’s imagine, in the future, you decide to expand the GetModels method. You’re very tired, and make a
        silly typo:
      </TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>
        Modify the GetModels method to include the typo and try running the tests again. You should see that the test
        fails, and a nice descriptive message telling you why.
      </TypographyP>
    </div>
  );
};
