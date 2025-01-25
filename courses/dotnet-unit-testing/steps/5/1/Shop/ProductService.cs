namespace Shop;

public class ProductService
{
    private readonly IProductRepository _productRepository;

    public ProductService(IProductRepository productRepository)
    {
        _productRepository = productRepository;
    }

    public async Task<Product> GetProduct(int productId)
    {
        var product = await _productRepository.GetProductById(productId);

        if (DateTime.Now.Month == 12)
        {
            product.Price *= 0.9m;
        }

        return product;
    }
}
