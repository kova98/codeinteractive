namespace Cars.Test;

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