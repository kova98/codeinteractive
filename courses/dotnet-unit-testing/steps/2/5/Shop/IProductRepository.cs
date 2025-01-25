namespace Shop;

public interface IProductRepository
{
    Task<Product> GetProductById(int productId);
    Task UpdateProduct(object product);
}
