// parts.js
export const parts = [
  {
    value: 1,
    chapter: 1,
    label: '1. Benefits Of Unit Testing',
    description: `
      <p>Unit Tests are small, fast, automated tests that test specific behaviors in isolation. Unit Tests,
      among other things:</p>
      <ul class="list-disc ml-5 mt-3">
        <li>Improve the quality of your code</li>
        <li>Make refactoring easier</li>
        <li>Help you find bugs faster</li>
        <li>Help you write better code</li>
        <li>Help you understand your code better</li>
      </ul>
    `,
    code: `
    public class CarService
    {  
      public string[] GetModels(string make) => make switch
      {
        "Honda" => new[] { "Civic", "Accord", "CR-V" },
        "Tesla" => new[] { "Model S", "Model Y" },
        "Ford" => new[] { "Mustang" },
        _ => throw new ArgumentException("Invalid car make", nameof(make))
      };
    }
    `,
  },
  {
    value: 2,
    chapter: 1,
    label: '2. Unit Testing Best Practices',
    description: `
      <p>In this part, we will dive into the best practices for unit testing in .NET.</p>
    `,
    code: `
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
    `,
  },
  // Add more parts as needed
];
