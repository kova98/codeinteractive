using Shop;

public class ProductServiceTests
{
    private readonly IProductRepository _productRepository = Substitute.For<IProductRepository>();
    private readonly IDateTimeProvider _dateTimeProvider = Substitute.For<IDateTimeProvider>();

    private readonly ProductService _productService;
    public ProductServiceTests()
    {
        _productService = new ProductService(_productRepository, _dateTimeProvider);
    }

    [Fact]
    public async Task GetProduct_WhenDecember_Applies10PercentDiscount()
    {
        var product = new Product { Price = 100 };
        _productRepository.GetProductById(123).Returns(product);
        var aDayInDecember = new DateTime(2023, 12, 15);
        _dateTimeProvider.Now.Returns(aDayInDecember);

        var result = await _productService.GetProduct(123);

        Assert.Equal(90, result.Price);
    }
}
