using MiniStore.Core.Interfaces;

namespace MiniStore.Infrastructure.Storage;

public class FileProductImageStorage : IProductImageStorage
{
    private readonly string _directory;

    public FileProductImageStorage(string webRootPath)
    {
        _directory = Path.Combine(webRootPath, "images", "products");
    }

    public async Task<string> SaveAsync(Stream image, string extension, CancellationToken cancellationToken)
    {
        Directory.CreateDirectory(_directory);

        var fileName = $"img_{Guid.NewGuid()}{extension}";
        var path = Path.Combine(_directory, fileName);
        var destination = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None, 4096, useAsync: true);

        try
        {
            await using (destination)
            {
                await image.CopyToAsync(destination, cancellationToken);
            }
        }
        catch
        {
            File.Delete(path);
            throw;
        }

        return $"/images/products/{fileName}";
    }

    public void Delete(string imageUrl) => File.Delete(Path.Combine(_directory, Path.GetFileName(imageUrl)));
}
