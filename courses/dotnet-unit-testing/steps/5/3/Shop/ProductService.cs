namespace Shop;

public class ProductService
{
    private readonly IProductRepository _productRepository;
    private readonly IDateTimeProvider _dateTimeProvider;

    public ProductService(
        IProductRepository productRepository,
        IDateTimeProvider dateTimeProvider)
    {
        _productRepository = productRepository;
        _dateTimeProvider = dateTimeProvider;
    }

    public async Task<Product> GetProduct(int productId)
    {
        var product = await _productRepository.GetProductById(productId);

        if (_dateTimeProvider.Now.Month == 12)
        {
            product.Price *= 0.9m;
        }

        return product;
    }
}
