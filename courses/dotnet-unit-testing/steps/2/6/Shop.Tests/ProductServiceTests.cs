using Shop;

public class ProductServiceTests
{
    private readonly IProductRepository _productRepo;
    private readonly INotificationService _notificationService;
    private readonly ProductService _productService;

    public ProductServiceTests()
    {
        _productRepo = Substitute.For<IProductRepository>();
        _notificationService = Substitute.For<INotificationService>();
        _productService = new ProductService(_productRepo, _notificationService);
    }

    [Fact]
    public async Task ProcessOrder_Success_CallsProductUpdated()
    {
        var product = new Product { QuantityAvailable = 10 };
        _productRepo.GetProductById(123).Returns(product);

        await _productService.ProcessOrder(123, 1);

        await _notificationService.Received(1).ProductUpdated(product);
    }

    [Fact]
    public async Task ProcessOrder_ProductWithdrawnExceptionThrown_ReturnsErrorMessage()
    {
        var product = new Product { QuantityAvailable = 10 };
        _productRepo.GetProductById(123).Returns(product);
        var exception = new TransientDbErrorException();
        _productRepo.UpdateProduct(product).ThrowsAsync(exception);

        var result = await _productService.ProcessOrder(123, 1);

        Assert.Equal("There was an error. Please try again.", result);
    }


    [Fact]
    public async Task ProcessOrder_InsufficientStock_ReturnsErrorMessage()
    {
        var product = new Product { QuantityAvailable = 10 };
        _productRepo.GetProductById(123).Returns(product);

        var result = await _productService.ProcessOrder(productId: 123, quantityOrdered: 11);

        Assert.Equal("Insufficient stock to process the order.", result);
    }

    [Fact]
    public async Task ProcessOrder_SufficientStock_ReturnsSuccessMessage()
    {
        var product = new Product { QuantityAvailable = 10 };
        _productRepo.GetProductById(123).Returns(product);

        var result = await _productService.ProcessOrder(productId: 123, quantityOrdered: 5);

        Assert.Equal("Order processed successfully.", result);
    }
}
