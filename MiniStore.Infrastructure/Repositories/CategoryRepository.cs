using Microsoft.EntityFrameworkCore;
using Microsoft.Data.Sqlite;
using MiniStore.Core.Entities;
using MiniStore.Core.Exceptions;
using MiniStore.Core.Interfaces;

namespace MiniStore.Infrastructure.Repositories
{
    public class CategoryRepository : ICategoryRepository
    {
        private readonly AppDbContext _context;

        public CategoryRepository(AppDbContext context)
        {
            _context = context;
        }

        public async Task<IReadOnlyList<Category>> GetAllAsync(int skip = 0, int count = 10)
        {
            return await _context.Categories
                .AsNoTracking()
                .OrderBy(c => c.Id)
                .Skip(skip)
                .Take(count)
                .ToListAsync();
        }

        public async Task<IReadOnlyDictionary<string, int>> GetIdsByNameAsync(CancellationToken cancellationToken)
        {
            var categories = await _context.Categories
                .Select(c => new { c.Name, c.Id })
                .ToListAsync(cancellationToken);

            return categories
                .GroupBy(c => c.Name.Trim(), StringComparer.OrdinalIgnoreCase)
                .Where(group => group.Count() == 1)
                .ToDictionary(
                    group => group.Key,
                    group => group.Single().Id,
                    StringComparer.OrdinalIgnoreCase);
        }

        public async Task<Category?> GetByIdAsync(int id)
        {
            return await _context.Categories
                .AsNoTracking()
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<Category> AddAsync(Category category)
        {
            _context.Categories.Add(category);
            category.NormalizedName = category.Name.Trim().ToUpperInvariant();
            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException exception) when (IsDuplicateName(exception.InnerException))
            {
                throw new DuplicateCategoryNameException(exception);
            }

            return category;
        }

        public async Task<bool> UpdateAsync(Category category)
        {
            var normalizedName = category.Name.Trim().ToUpperInvariant();

            try
            {
                var updatedRows = await _context.Categories
                    .Where(c => c.Id == category.Id)
                    .ExecuteUpdateAsync(setters => setters
                        .SetProperty(c => c.Name, category.Name)
                        .SetProperty(c => c.Description, category.Description)
                        .SetProperty(c => c.NormalizedName, normalizedName));

            

                return updatedRows > 0;
            }
            catch (SqliteException exception) when (IsDuplicateName(exception))
            {
                throw new DuplicateCategoryNameException(exception);
            }
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var deletedRows = await _context.Categories
                .Where(c => c.Id == id && !c.Products.Any())
                .ExecuteDeleteAsync();

            return deletedRows > 0;
        }

        private static bool IsDuplicateName(Exception? exception)
        {
            const int UniqueConstraintError = 2067;
            return exception is SqliteException sqliteException
                && sqliteException.SqliteExtendedErrorCode == UniqueConstraintError
                && sqliteException.Message.Contains(
                    "UNIQUE constraint failed: Categories.NormalizedName", StringComparison.Ordinal);
        }
    }
}
