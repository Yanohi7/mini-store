using Microsoft.AspNetCore.Mvc;
using MiniStore.Core.Entities;
using MiniStore.Core.Services;
using MiniStore.WebAPI.Services;
using WebAPI.DTOs;

namespace WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductsController : ControllerBase
    {
        private readonly ProductService _products;
        private readonly ProductCsvService _csv;
        private readonly ProductImageService _images;
        private readonly ILogger<ProductsController> _logger;

        public ProductsController(
            ProductService products,
            ProductCsvService csv,
            ProductImageService images,
            ILogger<ProductsController> logger)
        {
            _products = products;
            _csv = csv;
            _images = images;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<Product>>> GetAll([FromQuery] int skip = 0, [FromQuery] int count = 10)
        {
            if (skip < 0 || count <= 0)
            {
                return BadRequest("Skip parameter should be 0 or more, and count should be more than zero");
            }

            _logger.LogInformation("Getting list of products: skip={Skip}, count={Count}", skip, count);
            return Ok(await _products.GetAllAsync(skip, count));
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Product>> GetById(int id)
        {
            var product = await _products.GetByIdAsync(id);
            if (product is null)
            {
                return NotFound("This product doesn't exist!");
            }

            return Ok(product);
        }

        [HttpPost]
        public async Task<ActionResult<Product>> Create([FromBody] ProductRequestDto request)
        {
            var (created, errors) = await _products.CreateAsync(ToInput(request));
            if (created is null)
            {
                return BadRequest(errors);
            }

            _logger.LogInformation("Created product {ProductId}", created.Id);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] ProductRequestDto request)
        {
            var (updated, errors) = await _products.UpdateAsync(id, ToInput(request));
            if (errors.Count > 0)
            {
                return BadRequest(errors);
            }

            if (!updated)
            {
                return NotFound("The product doesn't exist!");
            }

            _logger.LogInformation("Updated product {ProductId}", id);
            return NoContent();
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            if (!await _products.DeleteAsync(id))
            {
                return NotFound("The product doesn't exist!");
            }

            _logger.LogInformation("Deleted product {ProductId}", id);
            return NoContent();
        }

        [HttpPost("{id:int}/image")]
        public async Task<IActionResult> UploadImage(int id, IFormFile file, CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest("File is empty");
            }

            await using var input = file.OpenReadStream();
            var (imageUrl, error) = await _images.UploadAsync(id, input, file.FileName, cancellationToken);
            if (error is not null)
            {
                return BadRequest(error);
            }

            if (imageUrl is null)
            {
                return NotFound();
            }

            return Ok(new { imageUrl });
        }

        [HttpGet("export")]
        public async Task ExportCsv(CancellationToken cancellationToken)
        {
            Response.ContentType = "text/csv; charset=utf-8";
            Response.Headers.ContentDisposition = "attachment; filename=\"products.csv\"";

            await _csv.ExportAsync(Response.Body, cancellationToken);
            _logger.LogInformation("CSV exported");
        }

        [HttpPost("import")]
        public async Task<ActionResult<ImportResultDto>> ImportCsv(IFormFile file, CancellationToken cancellationToken)
        {
            if (file is null || file.Length == 0)
            {
                return BadRequest("File isn't given or is empty");
            }

            await using var input = file.OpenReadStream();
            var (result, error) = await _csv.ImportAsync(input, file.FileName, cancellationToken);
            if (error is not null)
            {
                return BadRequest(error);
            }

            _logger.LogInformation("Products imported from CSV");
            return Ok(result);
        }

        private static ProductInput ToInput(ProductRequestDto request) => new(
            request.Name, request.Price, request.StockQuantity, request.IsAvailable, request.CategoryId);
    }
}
