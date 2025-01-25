namespace Shop;

public class ProductService
{
    private readonly IProductRepository _productRepo;

    public ProductService(IProductRepository productRepository)
    {
        _productRepo = productRepository;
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

        return "Order processed successfully.";
    }
}
