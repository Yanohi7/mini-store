using MiniStore.Core.Entities;
using MiniStore.Core.Interfaces;
using MiniStore.Core.Validation;

namespace MiniStore.Core.Services;

public record ProductImportRow(
    long LineNumber,
    string Name,
    decimal? Price,
    int? StockQuantity,
    bool? IsAvailable,
    string CategoryName);

public record ProductImportError(long RowNumber, string Message);

public class ProductImportService
{
    private readonly IProductRepository _products;
    private readonly ICategoryRepository _categories;
    private readonly ProductValidator _validator;

    public ProductImportService(
        IProductRepository products, ICategoryRepository categories, ProductValidator validator)
    {
        _products = products;
        _categories = categories;
        _validator = validator;
    }

    public async Task<(int ImportedCount, IReadOnlyList<ProductImportError> Errors)> ImportAsync(
        IReadOnlyList<ProductImportRow> rows, CancellationToken cancellationToken)
    {
        var categoryIdsByName = await _categories.GetIdsByNameAsync(cancellationToken);
        var products = new List<Product>();
        var rowErrors = new List<ProductImportError>();

        foreach (var row in rows)
        {
            cancellationToken.ThrowIfCancellationRequested();
            var errors = new List<string>();

            if (row.Price is null)
                errors.Add("Price must be a number. Use a dot as the decimal separator.");

            if (row.StockQuantity is null)
                errors.Add("StockQuantity must be an integer.");

            errors.AddRange(_validator.Validate(row.Name, row.Price, row.StockQuantity));

            if (row.IsAvailable is null)
                errors.Add("IsAvailable must be a boolean (e.g. true, false, 1 or 0).");

            var categoryId = 0;
            if (string.IsNullOrWhiteSpace(row.CategoryName))
            {
                errors.Add("Category name is required.");
            }
            else if (!categoryIdsByName.TryGetValue(row.CategoryName.Trim(), out categoryId))
            {
                errors.Add($"Category '{row.CategoryName}' must match exactly one category in the database.");
            }

            if (errors.Count > 0)
            {
                rowErrors.Add(new ProductImportError(row.LineNumber, string.Join(" ", errors)));
                continue;
            }

            products.Add(new Product
            {
                Name = row.Name,
                Price = row.Price.GetValueOrDefault(),
                StockQuantity = row.StockQuantity.GetValueOrDefault(),
                IsAvailable = row.IsAvailable.GetValueOrDefault(),
                CategoryId = categoryId
            });
        }

        if (products.Count > 0)
        {
            await _products.AddRangeAsync(products, cancellationToken);
        }

        return (products.Count, rowErrors);
    }
}
