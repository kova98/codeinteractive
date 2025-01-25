namespace Cars.Test;

public class CarServiceTests
{
    private readonly ICarRepository _carRepository = Substitute.For<ICarRepository>();
    private readonly CarService _carService;

    public CarServiceTests()
    {
        _carService = new CarService(_carRepository);
    }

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
        var models = _carService.GetModels(make);

        Assert.Equal(expectedModels, models);
    }

    [Fact]
    public async Task GetModelsFromDb_InvalidMake_ThrowsExceptionWithMessage()
    {
        _carRepository.GetModels("InvalidMake").Returns((string[])null);
        var action = () => _carService.GetModelsFromDb("InvalidMake");

        var exception = await Assert.ThrowsAsync<InvalidCarMakeException>(action);

        Assert.Equal("Invalid car make: InvalidMake", exception.Message);
    }

    [Fact]
    public void GetModels_EmptyMake_ThrowsArgumentException()
    {
        var action = () => _carService.GetModels("");

        var exception = Assert.Throws<ArgumentException>(action);

        Assert.Equal("Make cannot be empty", exception.Message);
    }

    [Fact]
    public void GetModels_InvalidMake_ThrowsExceptionWithMessage()
    {
        var action = () => _carService.GetModels("InvalidMake");

        var exception = Assert.Throws<InvalidCarMakeException>(action);

        Assert.Equal("Invalid car make: InvalidMake", exception.Message);
    }

}