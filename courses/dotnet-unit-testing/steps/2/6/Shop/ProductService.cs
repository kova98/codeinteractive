namespace Shop;

public class ProductService
{
    private readonly IProductRepository _productRepo;
    private readonly INotificationService _notificationService;

    public ProductService(IProductRepository productRepo, INotificationService notificationService)
    {
        _productRepo = productRepo;
        _notificationService = notificationService;
    }

    public async Task<string> ProcessOrder(int productId, int quantityOrdered)
    {
        var product = await _productRepo.GetProductById(productId);
        if (product.QuantityAvailable < quantityOrdered)
        {
            return "Insufficient stock to process the order.";
        }

        product.QuantityAvailable -= quantityOrdered;

        try
        {
            await _productRepo.UpdateProduct(product);
        }
        catch (TransientDbErrorException)
        {
            return $"There was an error. Please try again.";
        }
        catch
        {
            return "There was an error.";
        }

        await _notificationService.ProductUpdated(product);

        return "Order processed successfully.";
    }
}
