namespace WebAPI.DTOs;

public sealed class ImportResultDto
{
    public int ImportedCount { get; set; }
    public int FailedCount => Errors.Count;
    public List<ImportRowErrorDto> Errors { get; set; } = [];
}

public sealed class ImportRowErrorDto
{
    public long RowNumber { get; set; }
    public string Message { get; set; } = string.Empty;
}