using CsvHelper;

namespace WebAPI.DTOs
{
    [CsvRecord]
    public sealed partial class ProductImportRowDto
    {
        public string Name { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int StockQuantity { get; set; }
        public bool IsAvailable { get; set; }
        public string Category { get; set; } = string.Empty;
    }
}
