'use client';

import * as React from 'react';
import { TypographyH2, TypographyInlineCode, TypographyP } from '@/components/typography-components';
import { CodeSnippet } from '@/components/tutorial-runner/code-snippet';

export const Part5: React.FC = () => {
  const commentSnippet = `
// Given a CarService

// When GetModels is called with the parameter "Ford"

// Then we should get a list containing one item - "Mustang"
`.trim();
  const codeSnippet = `
public class CarServiceTests
{
    [Fact]
    public void GetModels_Ford_ReturnsMustang()
    {
        var carService = new CarService();
        var models = carService.GetModels("Ford");
        Assert.Single(models);
        Assert.Single(models, "Mustang");
    }
}
`.trim();

  return (
    <div>
      <TypographyH2>Your First Test</TypographyH2>
      <TypographyP>
        Let’s write our first test! Say that we want to ensure that when the{' '}
        <TypographyInlineCode>GetModels</TypographyInlineCode> function is called for the make <b>"Ford"</b>, the result
        is <b>"Mustang"</b>.
      </TypographyP>
      <TypographyP>
        Remembering the simple Given/When/Then pattern, we can write the following test case in plain English:
      </TypographyP>
      <CodeSnippet code={commentSnippet} />
      <TypographyP>Let’s turn this into code.</TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>
        Our code contains two assertions. The first one asserts that the models array contains only a single item, and
        the second one asserts that that item is “Mustang”.
      </TypographyP>
      <TypographyP>
        Try running the test by copying it into the editor and hitting the <b>Run Tests</b> button.
      </TypographyP>
    </div>
  );
};
