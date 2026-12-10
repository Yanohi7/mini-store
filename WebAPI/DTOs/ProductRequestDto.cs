namespace WebAPI.DTOs;

public record ProductRequestDto(
    string Name,
    decimal Price,
    int StockQuantity,
    bool IsAvailable,
    int CategoryId);
