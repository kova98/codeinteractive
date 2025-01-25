namespace Cars;

public class CarService(ICarRepository carRepository)
{
    public string[] GetModels(string make) => make switch
    {
        "Honda" => new[] { "Civic", "Accord", "CR-V" },
        "Tesla" => new[] { "Model S", "Model 3", "Model X", "Model Y" },
        "Ford" => new[] { "Mustang", "F-150", "Explorer", "Escape" },
        "Toyota" => new[] { "Camry", "Corolla", "Highlander", "Rav4" },
        "Chevrolet" => new[] { "Silverado", "Equinox", "Malibu" },
        "BMW" => new[] { "3 Series", "5 Series", "X3", "X5" },
        "Mercedes" => new[] { "A-Class", "E-Class", "S-Class", "GLC" },
        "" => throw new ArgumentException("Make cannot be empty"),
        _ => throw new InvalidCarMakeException(make)
    };

    public async Task<string[]> GetModelsFromDb(string make)
    {
        if (make == null)
        {
            throw new ArgumentNullException(make);
        }

        try
        {
            return await carRepository.GetModels(make);
        }
        catch (InvalidCarMakeException e)
        {
            return new[] { e.Message };
        }
    }
}
