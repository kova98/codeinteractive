namespace Shop;

public interface IProductRepository
{
    Task<Product> GetProductById(int productId);
}
