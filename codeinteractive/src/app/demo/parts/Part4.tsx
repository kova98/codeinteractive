'use client';

import * as React from 'react';
import { TypographyH2, TypographyP } from '@/app/demo/typography-components';
import { CodeSnippet } from '@/app/demo/code-snippet';

export const Part4: React.FC = () => {
  const codeSnippet = `
dotnet new xunit -o YourProject.Tests
dotnet sln add YourProject.Tests
`.trim();

  const generatedTestCode = `
public class UnitTest1
{
  [Fact]
  public void Test1()
  { }
}
`.trim();

  return (
    <div>
      <TypographyH2>Creating the Test Project</TypographyH2>
      <TypographyP>
        Let’s create the test project! First, make sure you’ve installed the latest .NET SDK. Then, starting in your
        solution folder, execute the following commands:
      </TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>
        This will create a new project with the xUnit template and add it to your solution. You will see that the
        following class has been generated:
      </TypographyP>
      <CodeSnippet code={generatedTestCode} />
    </div>
  );
};
