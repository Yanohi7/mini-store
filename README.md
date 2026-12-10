# MiniStore

MiniStore is a catalog management app with a C# REST API and a React dashboard. It manages products, categories, prices, stock, availability, and product photos. The API also supports bulk CSV imports and catalog exports.

**Stack:** ASP.NET Core (.NET 10), Entity Framework Core, SQLite, CsvHelper, Swagger UI, React, TypeScript, and Vite.

## Screenshots

**Products** · Search and sort the catalog, edit stock and pricing, and upload product photos.

![MiniStore products dashboard with a selected product and photo upload control](products.jpg)

<details>
<summary>Category management and CSV import</summary>

**Categories** · Search and manage product categories.

![MiniStore category management dashboard](categories.jpg)

**CSV import** · Upload a file using the expected product columns.

![MiniStore CSV import dialog with the required column names](csv-import.jpg)

</details>

## Run locally

Requires [.NET 10 SDK](https://dotnet.microsoft.com/download/dotnet/10.0). The repository includes a SQLite database with demonstration data and a built copy of the React dashboard. Start the API from the `WebAPI` directory so the relative database path resolves to the included `shop.db`:

```bash
git clone https://github.com/Yanohi7/mini-store.git
cd mini-store/WebAPI
dotnet run --launch-profile http
```

- [Dashboard](http://localhost:5800/ministore/index.html#/products)
- [Swagger UI](http://localhost:5800/swagger/index.html)
- [Products API](http://localhost:5800/api/products)

To develop the React client, keep the API running and open a separate terminal in the repository root. Use Node.js 24 LTS and npm:

```bash
cd webclient
npm ci
npm run dev
```

Open [the Vite development server](http://localhost:52849/). The client uses `http://localhost:5800` by default. Set `VITE_API_URL` if you run the API at a different origin.

## API overview

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/products` | List products with `skip` and `count` pagination |
| GET | `/api/products/{id}` | Get a product |
| POST | `/api/products` | Create a product |
| PUT / DELETE | `/api/products/{id}` | Update or delete a product |
| GET | `/api/categories` | List categories with `skip` and `count` pagination |
| GET | `/api/categories/{id}` | Get a category |
| POST | `/api/categories` | Create a category |
| PUT / DELETE | `/api/categories/{id}` | Update or delete a category |
| POST | `/api/products/{id}/image` | Upload a JPG, PNG, or WebP product image |
| POST | `/api/products/import` | Import products from CSV and report invalid rows |
| GET | `/api/products/export` | Download the catalog as CSV |

Image and CSV uploads use `multipart/form-data` with a field named `file`. Category names are unique regardless of case. The API returns `409 Conflict` when a request attempts to delete a category that still has products.

### CSV example

```csv
Name,Price,StockQuantity,IsAvailable,Category
Earl Grey Tea,140.00,15,true,Tea
```

Use a dot as the decimal separator and a category name that already exists. The importer saves valid rows and reports validation errors with their row numbers.

## Project structure

| Directory | Responsibility |
| --- | --- |
| `WebAPI/` | HTTP controllers, API DTOs, Swagger configuration, migrations, and the hosted dashboard |
| `MiniStore.Core/` | Domain entities, business services, validation, and repository interfaces |
| `MiniStore.Infrastructure/` | EF Core repositories and local storage for product photos |
| `webclient/` | React and TypeScript dashboard source |
| `MiniStore.Tests/` | xUnit test project |

## In progress

ASP.NET Core Identity is configured and the SQLite schema includes its tables. Administrator sign-in and role-based API protection are still in progress. The current dashboard is a local catalog-management demo.
