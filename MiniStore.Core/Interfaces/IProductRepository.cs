using System.Collections.Generic;
using System.Threading.Tasks;
using MiniStore.Core.Entities;

namespace MiniStore.Core.Interfaces
{
    public interface IProductRepository
    {
        Task<IReadOnlyList<Product>> GetAllAsync(int skip = 0, int count = 10);

        Task AddRangeAsync(IReadOnlyList<Product> products, CancellationToken cancellationToken);

        Task<IReadOnlyList<Product>> GetAllForExportAsync(CancellationToken cancellationToken);

        Task<Product?> GetByIdAsync(int id);

        Task<Product> AddAsync(Product product);

        Task<bool> UpdateAsync(Product product);

        Task<bool> DeleteAsync(int id);

        Task<bool> UpdateImageUrlAsync(int id, string imageUrl, CancellationToken cancellationToken);
    }
}
