namespace Shop;

public class ProductService
{
    private readonly IProductRepository _productRepository;

    public ProductService(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    public async Task<string> ProcessOrder(int productId, int quantityOrdered)
    {
        var product = await _productRepository.GetProductById(productId);
        if (product.QuantityAvailable < quantityOrdered)
        {
            return "Insufficient stock to process the order.";
        }

        product.QuantityAvailable -= quantityOrdered;
        await _productRepository.UpdateProduct(product);

        return "Order processed successfully.";
    }
}
