namespace MiniStore.Core.Interfaces;

public interface IProductImageStorage
{
    Task<string> SaveAsync(Stream image, string extension, CancellationToken cancellationToken);
    void Delete(string imageUrl);
}
