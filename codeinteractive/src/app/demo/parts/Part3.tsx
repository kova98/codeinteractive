'use client';

import * as React from 'react';
import { TypographyH2, TypographyP } from '@/app/demo/typography-components';
import { CodeSnippet } from '@/app/demo/code-snippet';

export const Part3: React.FC = () => {
  const codeSnippet = `
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddScoped<CarService>();
var app = builder.Build();
app.MapGet("/cars/{make}/models", (string make, CarService cs) => cs.GetModels(make));
app.Run();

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
      <TypographyP>Consider the following example of a simplified ASP.NET Core 7 application:</TypographyP>
      <CodeSnippet code={codeSnippet} />
      <TypographyP>This is what we will be testing!</TypographyP>
    </div>
  );
};
