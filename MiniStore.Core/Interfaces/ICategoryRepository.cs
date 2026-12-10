using System.Collections.Generic;
using System.Threading.Tasks;
using MiniStore.Core.Entities;

namespace MiniStore.Core.Interfaces
{
    public interface ICategoryRepository
    {
        Task<IReadOnlyList<Category>> GetAllAsync(int skip = 0, int count = 10);
        Task<IReadOnlyDictionary<string, int>> GetIdsByNameAsync(
    CancellationToken cancellationToken);
        Task<Category?> GetByIdAsync(int id);

        Task<Category> AddAsync(Category category);

        Task<bool> UpdateAsync(Category category);

        Task<bool> DeleteAsync(int id);
    }
}
