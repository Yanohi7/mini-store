using System.Collections.Generic;
using System.Linq; 
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using MiniStore.Core.Entities;
using MiniStore.Core.Interfaces;

namespace MiniStore.Infrastructure.Repositories
{
    public class ProductRepository : IProductRepository
    {
        private readonly AppDbContext _context;

        public ProductRepository(AppDbContext context)
        {
            _context = context;
        }   

        public async Task<IReadOnlyList<Product>> GetAllAsync(int skip = 0, int count = 10)
        {
            return await _context.Products
                .AsNoTracking()
                .OrderBy(p => p.Id)
                .Skip(skip)
                .Take(count)
                .ToListAsync();
        }

        public async Task<IReadOnlyList<Product>> GetAllForExportAsync(CancellationToken cancellationToken = default)
        {
            return await _context.Products
                .AsNoTracking()
                .Include(p => p.Category) 
                .OrderBy(p => p.Id)
                .ToListAsync(cancellationToken); 
        }


        public async Task<Product?> GetByIdAsync(int id)
        {
            return await _context.Products
                .AsNoTracking()
                .FirstOrDefaultAsync(p => p.Id == id);
        }

        public async Task<Product> AddAsync(Product product)
        {
            _context.Products.Add(product);

            await _context.SaveChangesAsync();

            return product;
        }

        public async Task AddRangeAsync(IReadOnlyList<Product> products, CancellationToken cancellationToken)
        {
            _context.Products.AddRange(products);
            await _context.SaveChangesAsync(cancellationToken);
        }

        public async Task<bool> UpdateAsync(Product product)
        {
            int affectedRows = await _context.Products
                .Where(p => p.Id == product.Id)
                .ExecuteUpdateAsync(s => s
                    .SetProperty(p => p.Name, product.Name)
                    .SetProperty(p => p.Price, product.Price)
                    .SetProperty(p => p.StockQuantity, product.StockQuantity)
                    .SetProperty(p => p.IsAvailable, product.IsAvailable)
                    .SetProperty(p => p.CategoryId, product.CategoryId));

            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            int deletedRows = await _context.Products
                .Where(p => p.Id == id)
                .ExecuteDeleteAsync();

            return deletedRows > 0;
        }

        public async Task<bool> UpdateImageUrlAsync(int id, string imageUrl, CancellationToken cancellationToken)
        {
            var product = await _context.Products.FindAsync([id], cancellationToken);

            if (product is null)
            {
                return false;
            }

            product.ImageUrl = imageUrl;
            await _context.SaveChangesAsync(cancellationToken);

            return true;
        }
    }
}
