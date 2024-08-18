import { Part1 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part1';
import { Part3 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part3';
import { Part2 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part2';
import { Part4 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part4';
import { Part5 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part5';
import { Part6 } from '@/app/tutorials/dotnet-unit-testing/_parts/Part6';
import { Part } from '@/lib/part';

export const parts: Part[] = [
  {
    value: 1,
    chapter: 1,
    label: '1.1. Benefits Of Unit Testing',
    comp: <Part1 />,
    canRun: false,
    initialCode: ``,
  },
  {
    value: 2,
    chapter: 1,
    label: '1.2. Example Project',
    comp: <Part2 />,
    canRun: false,
    initialCode: `
public class CarService
{
    public string[] GetModels(string make) => make switch
    {
        "Honda" => new[] { "Civic", "Accord", "CR-V" },
        "Tesla" => new[] { "Model S", "Model Y" },
        "Ford" => new[] { "Mustang" },
        _ => throw new ArgumentException("Invalid car make", nameof(make))
    };
}`.trim(),
  },
  {
    value: 3,
    chapter: 1,
    label: '1.3. The Testing Framework — xUnit',
    comp: <Part3 />,
    canRun: false,
    initialCode: `
public class UnitTest1
{
  [Fact]
  public void Test1()
  { 
  
  }
} 
  `.trim(),
  },
  {
    value: 4,
    chapter: 1,
    label: '1.4. Creating the Test Project',
    comp: <Part4 />,
    canRun: false,
    initialCode: `
// Given

// When

// Then
    
    `.trim(),
  },
  {
    value: 5,
    chapter: 1,
    label: '1.5. Your First Test',
    comp: <Part5 />,
    canRun: true,
    initialCode: `
// Given a CarService

// When GetModels is called with the parameter "Ford"

// Then we should get a list containing one item - "Mustang"`.trim(),
  },
  {
    value: 6,
    chapter: 1,
    label: '1.6. Detecting Regressions',
    comp: <Part6 />,
    canRun: true,
    initialCode: `
public class CarService
{
    public string[] GetModels(string make) => make switch
    {
        "Honda" => new[] { "Civic", "Accord", "CR-V" },
        "Tesla" => new[] { "Model S", "Model Y" },
        "Ford" => new[] { "Mustnag" }, // Typo introduced
        "Skoda" => new[] { "Fabia", "Octavia" },
        _ => throw new ArgumentException("Invalid car make", nameof(make))
    };
}`.trim(),
  },
  // Additional parts can be added as needed
];
