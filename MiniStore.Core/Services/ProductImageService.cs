using MiniStore.Core.Interfaces;

namespace MiniStore.Core.Services;

public class ProductImageService
{
    private static readonly HashSet<string> AllowedExtensions = new(StringComparer.Ordinal)
    {
        ".jpg", ".jpeg", ".png", ".webp"
    };

    private readonly IProductRepository _products;
    private readonly IProductImageStorage _imageStorage;

    public ProductImageService(IProductRepository products, IProductImageStorage imageStorage)
    {
        _products = products;
        _imageStorage = imageStorage;
    }

    public async Task<(string? ImageUrl, string? Error)> UploadAsync(
        int id, Stream image, string fileName, CancellationToken cancellationToken)
    {
        var extension = Path.GetExtension(fileName).ToLowerInvariant();
        if (!AllowedExtensions.Contains(extension))
        {
            return (null, "Wrong file format.");
        }

        var imageUrl = await _imageStorage.SaveAsync(image, extension, cancellationToken);
        bool updated;
        try
        {
            updated = await _products.UpdateImageUrlAsync(id, imageUrl, cancellationToken);
        }
        catch
        {
            _imageStorage.Delete(imageUrl);
            throw;
        }

        if (!updated)
        {
            _imageStorage.Delete(imageUrl);
            return (null, null);
        }

        return (imageUrl, null);
    }
}
