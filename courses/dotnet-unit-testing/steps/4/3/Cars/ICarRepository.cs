public interface ICarRepository
{
    Task<string[]> GetModels(string make);
}