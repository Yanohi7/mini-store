using System.Globalization;
using CsvHelper;
using MiniStore.Core.Services;
using WebAPI.DTOs;

namespace MiniStore.WebAPI.Services;

public class ProductCsvService
{
    private const int MaxRows = 10_000;

    private readonly ProductService _products;
    private readonly ProductImportService _import;

    public ProductCsvService(ProductService products, ProductImportService import)
    {
        _products = products;
        _import = import;
    }

    public async Task ExportAsync(Stream output, CancellationToken cancellationToken)
    {
        var products = await _products.GetAllForExportAsync(cancellationToken);
        var options = new CsvWriterOptions
        {
            FormatProvider = CultureInfo.InvariantCulture,
            WriteByteOrderMark = true
        };

        await using var csv = CsvWriter.Create(output, options, leaveOpen: true);
        await csv.WriteRecordAsync(
            ["Id", "Name", "Price", "StockQuantity", "IsAvailable", "Category"],
            cancellationToken);

        foreach (var product in products)
        {
            csv.WriteField(product.Id);
            csv.WriteField(product.Name);
            csv.WriteField(product.Price);
            csv.WriteField(product.StockQuantity);
            csv.WriteField(product.IsAvailable);
            csv.WriteField(product.Category?.Name ?? string.Empty);
            await csv.EndRecordAsync(cancellationToken);
        }

        await csv.FlushAsync(cancellationToken);
    }

    public async Task<(ImportResultDto? Result, string? Error)> ImportAsync(
        Stream input, string fileName, CancellationToken cancellationToken)
    {
        if (!string.Equals(Path.GetExtension(fileName), ".csv", StringComparison.OrdinalIgnoreCase))
        {
            return (null, "Only .csv files are supported.");
        }

        var options = new CsvReaderOptions
        {
            HasHeader = true,
            SkipEmptyLines = true,
            TrimWhitespace = true,
            TrackLineNumbers = true,
            FormatProvider = CultureInfo.InvariantCulture
        };

        using var csv = CsvReader.Create(input, options);
        await csv.ReadHeaderAsync(cancellationToken);
        if (!csv.TryValidateHeader<ProductImportRowDto>(out var missingColumns))
        {
            return (null, $"Missing CSV columns: {string.Join(", ", missingColumns)}");
        }

        var priceIndex = csv.GetFieldIndex(nameof(ProductImportRowDto.Price));
        var stockIndex = csv.GetFieldIndex(nameof(ProductImportRowDto.StockQuantity));
        var availableIndex = csv.GetFieldIndex(nameof(ProductImportRowDto.IsAvailable));
        var rows = new List<ProductImportRow>();

        while (await csv.ReadAsync(cancellationToken))
        {
            if (csv.RowNumber > MaxRows)
            {
                return (null, $"CSV can contain at most {MaxRows} product rows.");
            }

            var priceParsed = decimal.TryParse(
                csv.GetString(priceIndex).Trim(),
                NumberStyles.AllowLeadingSign | NumberStyles.AllowDecimalPoint,
                CultureInfo.InvariantCulture,
                out var price);
            var stockParsed = csv.TryParse<int>(stockIndex, out var stock);
            var availableParsed = csv.TryParse<bool>(availableIndex, out var isAvailable);

            rows.Add(new ProductImportRow(
                csv.LineNumber,
                csv.GetString(nameof(ProductImportRowDto.Name)),
                priceParsed ? price : null,
                stockParsed ? stock : null,
                availableParsed ? isAvailable : null,
                csv.GetString(nameof(ProductImportRowDto.Category))));
        }

        var (importedCount, errors) = await _import.ImportAsync(rows, cancellationToken);
        return (new ImportResultDto
        {
            ImportedCount = importedCount,
            Errors = errors.Select(error => new ImportRowErrorDto
            {
                RowNumber = error.RowNumber,
                Message = error.Message
            }).ToList()
        }, null);
    }
}
