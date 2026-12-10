using MiniStore.Core.Entities;
using MiniStore.Core.Interfaces;
using MiniStore.Core.Validation;

namespace MiniStore.Core.Services;

public record ProductInput(
    string Name,
    decimal Price,
    int StockQuantity,
    bool IsAvailable,
    int CategoryId);
 
public class ProductService
{
    private readonly IProductRepository _productRepository;
    private readonly ProductValidator _validator;

    public ProductService(
        IProductRepository productRepository,
        ProductValidator validator)
    {
        _productRepository = productRepository;
        _validator = validator;
    }

    public Task<IReadOnlyList<Product>> GetAllAsync(int skip, int count) =>
        _productRepository.GetAllAsync(skip, count);

    public Task<Product?> GetByIdAsync(int id) => _productRepository.GetByIdAsync(id);

    public Task<IReadOnlyList<Product>> GetAllForExportAsync(CancellationToken cancellationToken) =>
        _productRepository.GetAllForExportAsync(cancellationToken);

    public async Task<(Product? Product, IReadOnlyList<string> Errors)> CreateAsync(ProductInput input)
    {
        var errors = await _validator.ValidateRequestAsync(
            input.Name, input.Price, input.StockQuantity, input.CategoryId);

        if (errors.Count > 0)
        {
            return (null, errors);
        }

        var created = await _productRepository.AddAsync(ToProduct(input));
        return (created, Array.Empty<string>());
    }

    public async Task<(bool Updated, IReadOnlyList<string> Errors)> UpdateAsync(int id, ProductInput input)
    {
        var errors = await _validator.ValidateRequestAsync(
            input.Name, input.Price, input.StockQuantity, input.CategoryId);

        if (errors.Count > 0)
        {
            return (false, errors);
        }

        var updated = await _productRepository.UpdateAsync(ToProduct(input, id));
        return (updated, Array.Empty<string>());
    }

    public Task<bool> DeleteAsync(int id) => _productRepository.DeleteAsync(id);

    private static Product ToProduct(ProductInput input, int id = 0) => new()
    {
        Id = id,
        Name = input.Name,
        Price = input.Price,
        StockQuantity = input.StockQuantity,
        IsAvailable = input.IsAvailable,
        CategoryId = input.CategoryId
    };
}
