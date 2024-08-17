import { Part1 } from '@/app/demo/parts/Part1';
import { Part2 } from '@/app/demo/parts/Part2';
import { Part3 } from '@/app/demo/parts/Part3';
import { Part4 } from '@/app/demo/parts/Part4';
import { Part5 } from '@/app/demo/parts/Part5';
import { Part6 } from '@/app/demo/parts/Part6';

export const parts = [
  {
    value: 1,
    chapter: 1,
    label: '1.1. Benefits Of Unit Testing',
    comp: <Part1 />,
    initialCode: ``,
  },
  {
    value: 2,
    chapter: 1,
    label: '1.2. The Testing Framework — xUnit',
    comp: <Part2 />,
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
    value: 3,
    chapter: 1,
    label: '1.3. Example Project Setup',
    comp: <Part3 />,
    initialCode: `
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
}`.trim(),
  },
  {
    value: 4,
    chapter: 1,
    label: '1.4. Creating the Test Project',
    comp: <Part4 />,
    initialCode: `
dotnet new xunit -o YourProject.Tests
dotnet sln add YourProject.Tests

public class UnitTest1
{
  [Fact]
  public void Test1()
  { }
}`.trim(),
  },
  {
    value: 5,
    chapter: 1,
    label: '1.5. Writing and Running Your First Test',
    comp: <Part5 />,
    initialCode: `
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
}`.trim(),
  },
  {
    value: 6,
    chapter: 1,
    label: '1.6. Detecting Regressions',
    comp: <Part6 />,
    initialCode: `
public string[] GetModels(string make) => make switch
{
  "Honda" => new[] { "Civic", "Accord", "CR-V" },
  "Tesla" => new[] { "Model S", "Model Y" },
  "Ford" => new[] { "Mustnag" }, // Typo introduced
  "Skoda" => new[] { "Fabia", "Octavia" },
  _ => throw new ArgumentException("Invalid car make", nameof(make))
};`.trim(),
  },
  // Additional parts can be added as needed
];
