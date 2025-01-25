using Shop;

public class ProductServiceTests
{
    [Fact]
    public async Task ProcessOrder_InsufficientStock_ReturnsErrorMessage()
    {
        var productRepo = Substitute.For<IProductRepository>();
        var product = new Product { QuantityAvailable = 10 };
        productRepo.GetProductById(123).Returns(product);
        var productService = new ProductService(productRepo);

        var result = await productService.ProcessOrder(productId: 123, quantityOrdered: 11);

        Assert.Equal("Insufficient stock to process the order.", result);
    }

    [Fact]
    public async Task ProcessOrder_SufficientStock_ReturnsSuccessMessage()
    {
        var productRepo = Substitute.For<IProductRepository>();
        var product = new Product { QuantityAvailable = 10 };
        productRepo.GetProductById(123).Returns(product);
        var productService = new ProductService(productRepo);

        var result = await productService.ProcessOrder(productId: 123, quantityOrdered: 5);

        Assert.Equal("Order processed successfully.", result);
    }
}
