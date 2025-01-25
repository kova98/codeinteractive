using NSubstitute.ExceptionExtensions;

namespace Cars.Test;

public class CarServiceTests
{
    private readonly ICarRepository _carRepository = Substitute.For<ICarRepository>();
    private readonly CarService _carService;

    public CarServiceTests()
    {
        _carService = new CarService(_carRepository);
    }

    [Fact]
    public async Task GetModelsFromDb_InvalidCarMake_ReturnsErrorMessage()
    {
        _carRepository
            .GetModels("InvalidMake")
            .ThrowsAsync(new InvalidCarMakeException("InvalidMake"));

        var result = await _carService.GetModelsFromDb("InvalidMake");

        Assert.Single(result);
        Assert.Equal("Invalid car make: InvalidMake", result.First());
    }

    [Fact]
    public void GetModelsFromDb_NullMake_ThrowsArgumentNullException()
    {
        var action = () => _carService.GetModelsFromDb(null);

        Assert.ThrowsAsync<ArgumentNullException>(action);
    }
}