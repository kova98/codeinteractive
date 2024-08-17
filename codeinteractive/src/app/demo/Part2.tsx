'use client';

import * as React from 'react';
import { CodeSnippet } from '@/app/demo/code-snippet';

export const Part2: React.FC = () => {
  const codeSnippet = `
  public class CarServiceTests
  {
    [Fact]
    public void GetModels_ReturnsModelsForHonda()
    {
      var service = new CarService();
      var result = service.GetModels("Honda");
      Assert.Contains("Civic", result);
    }
  }
  `;

  return (
    <>
      <h2 className="text-3xl font-semibold tracking-tight">2. Unit Testing Best Practices</h2>
      <p>In this part, we will dive into the best practices for unit testing in .NET.</p>
      <CodeSnippet code={codeSnippet} />
    </>
  );
};
