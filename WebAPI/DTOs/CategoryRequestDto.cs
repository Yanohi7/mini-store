using System.ComponentModel.DataAnnotations;

namespace WebAPI.DTOs
{
    public class CategoryRequestDto
    {
        [Required]
        public string Name { get; init; } = string.Empty;

        public string? Description { get; init; }
    }
}
