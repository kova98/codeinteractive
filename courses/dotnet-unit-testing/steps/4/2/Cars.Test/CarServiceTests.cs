namespace Cars.Test;

public class CarServiceTests
{
    [Theory]
    [InlineData("Honda", new[] { "Civic", "Accord", "CR-V" })]
    [InlineData("Tesla", new[] { "Model S", "Model 3", "Model X", "Model Y" })]
    [InlineData("Ford", new[] { "Mustang", "F-150", "Explorer", "Escape" })]
    [InlineData("Toyota", new[] { "Camry", "Corolla", "Highlander", "Rav4" })]
    [InlineData("Chevrolet", new[] { "Silverado", "Equinox", "Malibu" })]
    [InlineData("BMW", new[] { "3 Series", "5 Series", "X3", "X5" })]
    [InlineData("Mercedes", new[] { "A-Class", "E-Class", "S-Class", "GLC" })]
    public void GetModels_ValidMake_ReturnsExpectedModels(string make, string[] expectedModels)
    {
        var carService = new CarService();

        var models = carService.GetModels(make);

        Assert.Equal(expectedModels, models);
    }

    [Fact]
    public void GetModels_InvalidMake_ThrowsExceptionWithMessage()
    {
        var carService = new CarService();
        var action = () => carService.GetModels("InvalidMake");

        var exception = Assert.Throws<InvalidCarMakeException>(action);

        Assert.Equal("Invalid car make: InvalidMake", exception.Message);
    }

    [Fact]
    public void GetModels_EmptyMake_ThrowsArgumentException()
    {
        throw new NotImplementedException();
    }
}