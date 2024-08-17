'use client';

import * as React from 'react';
import { TypographyH2, TypographyP } from '@/app/demo/typography-components';
import { CodeSnippet } from '@/app/demo/code-snippet';

export const Part5: React.FC = () => {
  const testCodeSnippet = `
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
}`.trim();

  return (
    <div>
      <TypographyH2>Writing and Running Your First Test</TypographyH2>
      <TypographyP>
        Let’s write our first test! Say that we want to ensure that when the GetModels function is called for the make
        “Ford”, the result is “Mustang”.
      </TypographyP>
      <TypographyP>
        Remembering the simple Given/When/Then pattern, we can write the following test case in plain English:
      </TypographyP>
      <CodeSnippet code={testCodeSnippet} />
      <TypographyP>
        Our code contains two assertions. The first one asserts that the models array contains only a single item, and
        the second one asserts that that item is “Mustang”.
      </TypographyP>
    </div>
  );
};
