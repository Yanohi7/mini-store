using MiniStore.Core.Entities;
using MiniStore.Core.Interfaces;

namespace MiniStore.Core.Services;

public enum CategoryDeleteResult
{
    Deleted,
    NotFound,
    HasProducts
}

public class CategoryService
{
    private readonly ICategoryRepository _categories;

    public CategoryService(ICategoryRepository categories)
    {
        _categories = categories;
    }

    public Task<IReadOnlyList<Category>> GetAllAsync(int skip, int count) =>
        _categories.GetAllAsync(skip, count);

    public Task<Category?> GetByIdAsync(int id) => _categories.GetByIdAsync(id);

    public Task<Category> CreateAsync(string name, string? description) =>
        _categories.AddAsync(new Category { Name = name, Description = description });

    public Task<bool> UpdateAsync(int id, string name, string? description) =>
        _categories.UpdateAsync(new Category { Id = id, Name = name, Description = description });

    public async Task<CategoryDeleteResult> DeleteAsync(int id)
    {
        if (await _categories.DeleteAsync(id))
        {
            return CategoryDeleteResult.Deleted;
        }

        return await _categories.GetByIdAsync(id) is null
            ? CategoryDeleteResult.NotFound
            : CategoryDeleteResult.HasProducts;
    }
}
