'use client';

import * as React from 'react';
import { TypographyH2, TypographyH3, TypographyInlineCode, TypographyP } from '@/components/typography-components';
import { CodeSnippet } from '@/components/tutorial-runner/code-snippet';

export const Part3: React.FC = () => {
  const codeSnippet = `
public class UnitTest1
{
  [Fact]
  public void Test1()
  { 
  
  }
} 
  `.trim();

  return (
    <div>
      <TypographyH2>The Testing Framework — xUnit</TypographyH2>
      <TypographyP>
        As we’re only covering the basics, the only thing we need is a <strong>testing framework</strong> to{' '}
        <strong>run our tests</strong> and write <strong>basic assertions</strong>.
      </TypographyP>
      <TypographyP>
        The most popular testing framework in the .NET ecosystem is <strong>xUnit</strong>. It’s free, open source, has
        a long history, and a big community. This is what we will be using.
      </TypographyP>
      <TypographyH3>Creating a Test Project</TypographyH3>
      <TypographyP>
        This guide sets up the test project for you, but in a real-world scenario, you would have to create it yourself.
        To create a test project, you can use the following command in your terminal:
      </TypographyP>
      <br />
      <TypographyInlineCode>dotnet new xunit -o YourProject.Tests</TypographyInlineCode>
      <br />
      <TypographyInlineCode>dotnet sln add YourProject.Tests</TypographyInlineCode>
      <br />
      <TypographyP>
        This will create a new project with the xUnit template and add it to your solution. You will see that the
        following class has been generated.
      </TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>
        Everything should look familiar, except for the <strong>Fact</strong> attribute.
      </TypographyP>
    </div>
  );
};
