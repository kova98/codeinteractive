namespace Cars;

public class InvalidCarMakeException : Exception
{
    public InvalidCarMakeException(string make)
        : base($"Invalid car make: {make}") { }
}