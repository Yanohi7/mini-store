using MiniStore.Core.Interfaces;

namespace MiniStore.Core.Validation;

public class ProductValidator
{
    private readonly ICategoryRepository _categoryRepository;

    public ProductValidator(ICategoryRepository categoryRepository)
    {
        _categoryRepository = categoryRepository;
    }

    public async Task<List<string>> ValidateRequestAsync(
        string? name, decimal price, int stockQuantity, int categoryId)
    {
        var errors = Validate(name, price, stockQuantity);

        if (await _categoryRepository.GetByIdAsync(categoryId) is null)
        {
            errors.Add("Category does not exist.");
        }

        return errors;
    }

    public List<string> Validate(
        string? name, decimal? price, int? stockQuantity)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(name))
        {
            errors.Add("Name is required.");
        }

        if (price is <= 0m)
        {
            errors.Add("Price must be greater than zero.");
        }

        if (stockQuantity is < 0)
        {
            errors.Add("Stock quantity cannot be negative.");
        }

        return errors;
    }
}
