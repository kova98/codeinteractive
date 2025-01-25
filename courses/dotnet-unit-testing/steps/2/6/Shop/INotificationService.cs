using Shop;

public interface INotificationService
{
    Task ProductUpdated(Product product);
}