using Microsoft.EntityFrameworkCore;
using MiniStore.Core.Entities;
using MiniStore.Core.Interfaces;
using MiniStore.Core.Services;
using MiniStore.Core.Validation;
using MiniStore.Infrastructure;
using MiniStore.Infrastructure.Repositories;
using MiniStore.Infrastructure.Storage;
using MiniStore.WebAPI.Services;
using Microsoft.AspNetCore.Identity;

var builder = WebApplication.CreateBuilder(args);


builder.Services.AddControllers();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite("Data Source=shop.db",
        sqlite => sqlite.MigrationsAssembly("MiniStore.WebApi")));

builder.Services.AddIdentity<IdentityUser, IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>();

builder.Services.AddAuthorization();

builder.Services.AddScoped<IProductRepository, ProductRepository>();
builder.Services.AddScoped<ICategoryRepository, CategoryRepository>();
builder.Services.AddScoped<ProductService>();
builder.Services.AddScoped<ProductValidator>();
builder.Services.AddScoped<CategoryService>();
builder.Services.AddScoped<ProductImportService>();
builder.Services.AddScoped<ProductCsvService>();
builder.Services.AddScoped<ProductImageService>();
builder.Services.AddSingleton<IProductImageStorage>(_ => new FileProductImageStorage(
    builder.Environment.WebRootPath ?? Path.Combine(builder.Environment.ContentRootPath, "wwwroot")));

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod());
});


var app = builder.Build();

app.UseCors();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    if (!db.Categories.Any())
    {
        var tea = new Category { Name = "Tea", Description = "Чай та трав'яні збори" };
        var coffee = new Category { Name = "Coffee", Description = "Зернова та мелена кава" };
        var sweets = new Category { Name = "Sweets", Description = "Солодощі до напоїв" };

        var products = new List<Product>
        {
            new Product { Name = "Зелений чай Сенча", Price = 150, StockQuantity = 20, IsAvailable = true, Category = tea },
            new Product { Name = "Чорний чай Ерл Грей", Price = 140, StockQuantity = 15, IsAvailable = true, Category = tea },
            new Product { Name = "Кава Арабіка Ефіопія", Price = 320, StockQuantity = 10, IsAvailable = true, Category = coffee },
            new Product { Name = "Еспресо Бленд", Price = 280, StockQuantity = 0, IsAvailable = false, Category = coffee },
            new Product { Name = "Чорний шоколад 75%", Price = 85, StockQuantity = 50, IsAvailable = true, Category = sweets }
        };

        foreach (var category in new[] { tea, coffee, sweets })
        {
            category.NormalizedName = category.Name.Trim().ToUpperInvariant();
        }

        db.Categories.AddRange(tea, coffee, sweets);
        db.Products.AddRange(products);
        db.SaveChanges();
    }
}

app.UseCors();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.UseStaticFiles();

app.Run();

