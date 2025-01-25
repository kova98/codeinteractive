namespace Cars.Test;

public class CarServiceTests
{
    [Theory]
    [InlineData("Honda", new[] { "Civic", "Accord", "CR-V" })]
    [InlineData("Tesla", new[] { "Model S", "Model 3", "Model X", "Model Y" })]
    [InlineData("Ford", new[] { "Mustang", "F-150", "Explorer", "Escape" })]
    [InlineData("Toyota", new[] { "Camry", "Corolla", "Highlander", "Rav4" })]
    [InlineData("Chevrolet", new[] { "Silverado", "Equinox", "Malibu" })]
    public void GetModels_ValidMake_ReturnsExpectedModels(string make, string[] expectedModels)
    {
        var carService = new CarService();

        var models = carService.GetModels(make);

        Assert.Equal(expectedModels, models);
    }
}