# Test-Driven Development & Verification Plan (TDD) — Postman Edition

## 1. Execution Workflow
1. Write unit tests (`products.service.spec.ts` and `products.controller.spec.ts`) covering all 6 service methods, query parameter combinations, and exception handling.
2. Run unit tests (`npm run test`) and confirm all pass.
3. Start the NestJS server in watch mode (`npm run start:dev`) on `http://localhost:3000`.
4. Import `postman/products-module.postman_collection.json` into **Postman**, run each request in sequence, and verify status codes, response bodies, and edge cases.

---

## 2. Unit Test Matrix (`ProductsService`)

| Test Case ID | Method | Input | Expected Outcome |
| :--- | :--- | :--- | :--- |
| `UT-01` | `findAll()` | No filters | Returns all 9 seeded products |
| `UT-02` | `findAll()` | `{ category: 'jeans' }` | Returns only products in `jeans` category (case-insensitive) |
| `UT-03` | `findAll()` | `{ inStock: true }` | Returns only products where `inStock === true` |
| `UT-04` | `findAll()` | `{ minPrice: 1000, maxPrice: 5000 }` | Returns products with `1000 <= price <= 5000` |
| `UT-05` | `findAll()` | `{ category: 'jackets', inStock: true, minPrice: 2000 }` | Returns intersection matching all 3 filters |
| `UT-06` | `findAll()` | `{ minPrice: 999999 }` | Returns empty array `[]` (no error thrown) |
| `UT-07` | `findOne(id)` | Valid existing `id` (e.g., `1`) | Returns matching `Product` object |
| `UT-08` | `findOne(id)` | Unknown `id` (e.g., `999`) | Throws `NotFoundException` with clear message |
| `UT-09` | `findByCategory(cat)` | `'t-shirts'` | Returns all t-shirts |
| `UT-10` | `findByCategory(cat)` | `'shoes'` (non-existent category) | Returns `[]` (does NOT throw `NotFoundException`) |
| `UT-11` | `create(dto)` | Valid `CreateProductDto` | Assigns unique numeric `id`, appends to array, returns created product |
| `UT-12` | `update(id, dto)` | `id = 1`, `{ price: 1450 }` | Updates only `price`, keeps `name`, `sizes`, `colors`, etc. intact |
| `UT-13` | `update(id, dto)` | `id = 999`, `{ price: 1450 }` | Throws `NotFoundException` |
| `UT-14` | `remove(id)` | Valid existing `id` | Removes product from array; subsequent `findOne(id)` throws `NotFoundException` |
| `UT-15` | `remove(id)` | Unknown `id` (`999`) | Throws `NotFoundException` |

---

## 3. Route Ordering Verification Test in Postman
1. **Deliberate Bug Test**: Temporarily place `@Get(':id')` above `@Get('category/:category')` in `ProductsController`.
   * Send `GET http://localhost:3000/products/category/jeans` in Postman.
   * Observed Result: Swallowed by `@Get(':id')`; `ParseIntPipe` fails on `"category"` and returns `400 Bad Request`.
2. **Fix Verification**: Place `@Get('category/:category')` above `@Get(':id')`.
   * Send `GET http://localhost:3000/products/category/jeans` in Postman.
   * Observed Result: Returns `200 OK` with matching jeans products.

---

## 4. Postman Collection (`postman/products-module.postman_collection.json`)
Import this JSON file into **Postman** (**File > Import** or **Import** button) to test all happy paths and edge cases:

```json
{
  "info": {
    "name": "NestJS Products Module (In-Memory)",
    "schema": "[https://schema.getpostman.com/json/collection/v2.1.0/collection.json](https://schema.getpostman.com/json/collection/v2.1.0/collection.json)"
  },
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:3000",
      "type": "string"
    }
  ],
  "item": [
    {
      "name": "1. GET All Products (200)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products"
      }
    },
    {
      "name": "2. GET Filter by Category - jeans (200)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/products?category=jeans",
          "host": ["{{baseUrl}}"],
          "path": ["products"],
          "query": [{ "key": "category", "value": "jeans" }]
        }
      }
    },
    {
      "name": "3. GET Filter by inStock=true (200)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/products?inStock=true",
          "host": ["{{baseUrl}}"],
          "path": ["products"],
          "query": [{ "key": "inStock", "value": "true" }]
        }
      }
    },
    {
      "name": "4. GET Filter by Price Range 1000-5000 (200)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/products?minPrice=1000&maxPrice=5000",
          "host": ["{{baseUrl}}"],
          "path": ["products"],
          "query": [
            { "key": "minPrice", "value": "1000" },
            { "key": "maxPrice", "value": "5000" }
          ]
        }
      }
    },
    {
      "name": "5. GET Combined Filters (200)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/products?category=jackets&inStock=true&minPrice=2000&maxPrice=6000",
          "host": ["{{baseUrl}}"],
          "path": ["products"],
          "query": [
            { "key": "category", "value": "jackets" },
            { "key": "inStock", "value": "true" },
            { "key": "minPrice", "value": "2000" },
            { "key": "maxPrice", "value": "6000" }
          ]
        }
      }
    },
    {
      "name": "6. Edge: Filters Matching Nothing -> [] (200)",
      "request": {
        "method": "GET",
        "url": {
          "raw": "{{baseUrl}}/products?category=jeans&minPrice=99999",
          "host": ["{{baseUrl}}"],
          "path": ["products"],
          "query": [
            { "key": "category", "value": "jeans" },
            { "key": "minPrice", "value": "99999" }
          ]
        }
      }
    },
    {
      "name": "7. GET By Category Param - t-shirts (200)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/category/t-shirts"
      }
    },
    {
      "name": "8. Edge: Unknown Category -> [] (200)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/category/nonexistent-cat"
      }
    },
    {
      "name": "9. GET Single Product by ID=1 (200)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/1"
      }
    },
    {
      "name": "10. Edge: Unknown Numeric ID=999 (404)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/999"
      }
    },
    {
      "name": "11. Edge: Non-Numeric ID=abc (400)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/abc"
      }
    },
    {
      "name": "12. POST Create Valid Product (201)",
      "request": {
        "method": "POST",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"Heavyweight Boxy Hoodie\",\n  \"description\": \"450gsm organic cotton fleece hoodie\",\n  \"price\": 3200,\n  \"category\": \"jackets\",\n  \"sizes\": [\"S\", \"M\", \"L\", \"XL\"],\n  \"colors\": [\"Charcoal\", \"Olive\"],\n  \"inStock\": true\n}"
        },
        "url": "{{baseUrl}}/products"
      }
    },
    {
      "name": "13. Edge: POST Missing Required Fields (400)",
      "request": {
        "method": "POST",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"name\": \"Incomplete Shirt\",\n  \"price\": 1200\n}"
        },
        "url": "{{baseUrl}}/products"
      }
    },
    {
      "name": "14. PATCH Partial Update Product ID=1 (200)",
      "request": {
        "method": "PATCH",
        "header": [{ "key": "Content-Type", "value": "application/json" }],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"price\": 1350,\n  \"inStock\": false\n}"
        },
        "url": "{{baseUrl}}/products/1"
      }
    },
    {
      "name": "15. DELETE Product ID=2 (204)",
      "request": {
        "method": "DELETE",
        "url": "{{baseUrl}}/products/2"
      }
    },
    {
      "name": "16. Verify Deleted Product ID=2 is Gone (404)",
      "request": {
        "method": "GET",
        "url": "{{baseUrl}}/products/2"
      }
    }
  ]
}