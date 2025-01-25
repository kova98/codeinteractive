namespace Cars.Test;

public class CarServiceTests
{
    [Fact]
    public void GetModels_Honda_ReturnsExpectedModels()
    {
        var carService = new CarService();

        var models = carService.GetModels("Honda");

        Assert.Equal(3, models.Length);
        Assert.Contains("Civic", models);
        Assert.Contains("Accord", models);
        Assert.Contains("CR-V", models);
    }
}