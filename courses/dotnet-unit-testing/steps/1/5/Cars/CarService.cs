namespace Cars;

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