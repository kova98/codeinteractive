using Xunit;

namespace Tests;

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
}

