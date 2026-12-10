using Microsoft.AspNetCore.Mvc;
using MiniStore.Core.Entities;
using MiniStore.Core.Exceptions;
using MiniStore.Core.Services;
using WebAPI.DTOs;

namespace MiniStore.WebAPI.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CategoriesController : ControllerBase
    {
        private readonly CategoryService _categories;
        private readonly ILogger<CategoriesController> _logger;

        public CategoriesController(CategoryService categories, ILogger<CategoriesController> logger)
        {
            _categories = categories;
            _logger = logger;
        }

        [HttpGet]
        public async Task<ActionResult<IReadOnlyList<Category>>> GetAll([FromQuery] int skip = 0, [FromQuery] int count = 10)
        {
            if (skip < 0 || count <= 0)
            {
                return BadRequest("Skip parameter should be 0 or more, and count should be more than zero.");
            }

            var categories = await _categories.GetAllAsync(skip, count);
            return Ok(categories);
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<Category>> GetById(int id)
        {
            var category = await _categories.GetByIdAsync(id);

            if (category is null)
            {
                return NotFound();
            }

            return Ok(category);
        }

        [HttpPost]
        public async Task<ActionResult<Category>> Create([FromBody] CategoryRequestDto request)
        {
            try
            {
                var created = await _categories.CreateAsync(request.Name, request.Description);
                _logger.LogInformation("Created category {CategoryId}", created.Id);

                return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
            }
            catch (DuplicateCategoryNameException exception)
            {
                return Conflict(exception.Message);
            }
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> Update(int id, [FromBody] CategoryRequestDto request)
        {
            try
            {
                if (!await _categories.UpdateAsync(id, request.Name, request.Description))
                {
                    return NotFound();
                }

                _logger.LogInformation("Updated category {CategoryId}", id);
                return NoContent();
            }
            catch (DuplicateCategoryNameException exception)
            {
                return Conflict(exception.Message);
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _categories.DeleteAsync(id);
            if (result == CategoryDeleteResult.Deleted)
            {
                _logger.LogInformation("Deleted category {CategoryId}", id);
                return NoContent();
            }

            if (result == CategoryDeleteResult.NotFound)
            {
                return NotFound();
            }

            return Conflict("Only empty categories can be deleted.");
        }

    }
}
