namespace Cars.Test;

public class CarServiceTests
{
    public static IEnumerable<object[]> CarMakesModels => new List<object[]>
    {
        new object[] {"Honda", new[] {"Civic", "Accord", "CR-V"}},
        new object[] {"Tesla", new[] {"Model S", "Model 3", "Model X", "Model Y"}},
        new object[] {"Ford", new[] {"Mustang", "F-150", "Explorer", "Escape"}},
        new object[] {"Toyota", new[] {"Camry", "Corolla", "Highlander", "Rav4"}},
        new object[] {"Chevrolet", new[] {"Silverado", "Equinox", "Malibu"}},
        new object[] {"BMW", new[] {"3 Series", "5 Series", "X3", "X5"}},
        new object[] {"Mercedes", new[] {"A-Class", "E-Class", "S-Class", "GLC"}}
    };

    [Theory]
    [MemberData(nameof(CarMakesModels))]
    public void GetModels_ValidMake_ReturnsExpectedModels(string make, string[] expectedModels)
    {
        var carService = new CarService();

        var models = carService.GetModels(make);

        Assert.Equal(expectedModels, models);
    }
}