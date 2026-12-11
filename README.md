# Products Module API (NestJS)

In-memory RESTful Products API built with NestJS, demonstrating modular architecture, DTO validation, dependency injection, and query/route parameter handling.

## Overview
- **Framework:** NestJS (TypeScript)
- **Architecture:** `Controller -> Service` (controller handles HTTP only; service owns data/business logic)
- **Storage:** In-memory array (seeded with 9 apparel products across `t-shirts`, `jeans`, `jackets`)
- **Validation:** Global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`)

## Project Structure
```text
src/
  main.ts
  app.module.ts
  products/
    dto/
      create-product.dto.ts
      update-product.dto.ts
      index.ts
    interfaces/
      product.interface.ts
      index.ts
    products.controller.ts
    products.controller.spec.ts
    products.service.ts
    products.service.spec.ts
    products.module.ts
postman/
  products-module.postman_collection.json
docs/
  TRD.md
  TDD.md
```

## Getting Started

### Prerequisites
- Node.js (LTS recommended)
- npm

### Install
```bash
npm install
```
> On Windows PowerShell, if script execution is disabled, use: `cmd /c "npm install"`

### Run (development)
```bash
npm run start:dev
```
Base URL: `http://localhost:3000`

### Build / Test / Lint
```bash
npm run test
npm run lint
npm run build
```

## Data Model

### Product
```json
{
  "id": 1,
  "name": "Classic Crew Neck T-Shirt",
  "description": "Soft cotton crew neck tee for everyday wear.",
  "price": 799,
  "category": "t-shirts",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["White", "Black", "Navy"],
  "inStock": true
}
```

### Create Product Payload (POST)
```json
{
  "name": "Heavyweight Boxy Hoodie",
  "description": "450gsm organic cotton fleece hoodie",
  "price": 3200,
  "category": "jackets",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["Charcoal", "Olive"],
  "inStock": true
}
```

## API Reference
Base path: `/products`

| Method | Endpoint | Description | Success |
|---|---|---|---:|
| GET | `/products` | List all products (supports filters) | 200 |
| GET | `/products/category/:category` | List products by category | 200 |
| GET | `/products/:id` | Get a product by ID | 200 |
| POST | `/products` | Create a product | 201 |
| PATCH | `/products/:id` | Partially update a product | 200 |
| DELETE | `/products/:id` | Delete a product | 204 |

---

### 1) Get All Products
**GET** `/products`

Returns all products. Supports optional, combinable query filters.

**Query Parameters**
| Name | Type | Required | Description |
|---|---|---:|---|
| `category` | string | No | Filter by category (case-insensitive), e.g. `jeans` |
| `inStock` | boolean | No | Filter by stock status (`true` / `false`) |
| `minPrice` | number | No | Minimum price (inclusive) |
| `maxPrice` | number | No | Maximum price (inclusive) |

**Example Requests**
- `GET /products`
- `GET /products?category=jeans`
- `GET /products?inStock=true`
- `GET /products?minPrice=1000&maxPrice=5000`
- `GET /products?category=jackets&inStock=true&minPrice=2000&maxPrice=6000`

**Success Response (`200 OK`)**
```json
[
  {
    "id": 4,
    "name": "Slim Fit Denim Jeans",
    "description": "Stretch denim jeans with a modern slim silhouette.",
    "price": 2499,
    "category": "jeans",
    "sizes": ["30", "32", "34", "36"],
    "colors": ["Indigo", "Black"],
    "inStock": true
  }
]
```

**Notes**
- No matching records returns `200` with an empty array `[]`.

---

### 2) Get Products by Category
**GET** `/products/category/:category`

Returns all products in the given category (case-insensitive).

**Path Parameters**
| Name | Type | Required | Description |
|---|---|---:|---|
| `category` | string | Yes | Category name (e.g. `t-shirts`, `jeans`, `jackets`) |

**Example Request**
- `GET /products/category/t-shirts`

**Success Response (`200 OK`)**
```json
[
  {
    "id": 1,
    "name": "Classic Crew Neck T-Shirt",
    "description": "Soft cotton crew neck tee for everyday wear.",
    "price": 799,
    "category": "t-shirts",
    "sizes": ["S", "M", "L", "XL"],
    "colors": ["White", "Black", "Navy"],
    "inStock": true
  }
]
```

**Notes**
- Unknown category returns `200` with `[]` (not `404`).
- This route is declared before `GET /products/:id` to avoid route collision.

---

### 3) Get Product by ID
**GET** `/products/:id`

Returns a single product by numeric ID.

**Path Parameters**
| Name | Type | Required | Description |
|---|---|---:|---|
| `id` | number | Yes | Numeric product ID |

**Example Request**
- `GET /products/1`

**Success Response (`200 OK`)**
```json
{
  "id": 1,
  "name": "Classic Crew Neck T-Shirt",
  "description": "Soft cotton crew neck tee for everyday wear.",
  "price": 799,
  "category": "t-shirts",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["White", "Black", "Navy"],
  "inStock": true
}
```

**Error Responses**
- `400 Bad Request` — invalid/non-numeric ID (e.g. `/products/abc`)
- `404 Not Found` — product does not exist (e.g. `/products/999`)

**Example Error (`404`)**
```json
{
  "message": "Product with ID 999 not found",
  "error": "Not Found",
  "statusCode": 404
}
```

---

### 4) Create Product
**POST** `/products`

Creates a new product. Request body is validated by DTO + global `ValidationPipe`.

**Request Body Fields**
| Field | Type | Required | Validation / Notes |
|---|---|---:|---|
| `name` | string | Yes | Non-empty string |
| `description` | string | Yes | Non-empty string |
| `price` | number | Yes | Number, `>= 0` |
| `category` | string | Yes | Non-empty string |
| `sizes` | string[] | Yes | Non-empty array of strings |
| `colors` | string[] | Yes | Non-empty array of strings |
| `inStock` | boolean | Yes | Boolean |

**Example Request**
```json
{
  "name": "Heavyweight Boxy Hoodie",
  "description": "450gsm organic cotton fleece hoodie",
  "price": 3200,
  "category": "jackets",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["Charcoal", "Olive"],
  "inStock": true
}
```

**Success Response (`201 Created`)**
```json
{
  "id": 10,
  "name": "Heavyweight Boxy Hoodie",
  "description": "450gsm organic cotton fleece hoodie",
  "price": 3200,
  "category": "jackets",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["Charcoal", "Olive"],
  "inStock": true
}
```

**Error Response**
- `400 Bad Request` — missing/invalid fields or unknown properties

---

### 5) Update Product (Partial)
**PATCH** `/products/:id`

Partially updates a product. Only provided fields are changed; untouched fields are preserved.

**Path Parameters**
| Name | Type | Required | Description |
|---|---|---:|---|
| `id` | number | Yes | Numeric product ID |

**Example Request**
```json
{
  "price": 1350,
  "inStock": false
}
```

**Success Response (`200 OK`)**
```json
{
  "id": 1,
  "name": "Classic Crew Neck T-Shirt",
  "description": "Soft cotton crew neck tee for everyday wear.",
  "price": 1350,
  "category": "t-shirts",
  "sizes": ["S", "M", "L", "XL"],
  "colors": ["White", "Black", "Navy"],
  "inStock": false
}
```

**Error Responses**
- `400 Bad Request` — invalid ID or invalid payload
- `404 Not Found` — product does not exist

---

### 6) Delete Product
**DELETE** `/products/:id`

Deletes a product by ID.

**Path Parameters**
| Name | Type | Required | Description |
|---|---|---:|---|
| `id` | number | Yes | Numeric product ID |

**Success Response**
- `204 No Content` (no response body)

**Error Responses**
- `400 Bad Request` — invalid/non-numeric ID
- `404 Not Found` — product does not exist

## Validation & Error Behavior
- **DTO validation (global):** unknown fields are rejected and invalid/missing fields return `400`.
- **ID parsing:** `ParseIntPipe` enforces numeric IDs (`400` for non-numeric values).
- **Not found:** missing product IDs return `404` with a clear message.
- **Category lookups:** unknown categories return `[]` (not an error).
- **Route ordering:** `GET /products/category/:category` is declared before `GET /products/:id` to prevent `"category"` from being parsed as an ID.

## Postman Collection
Collection file: `postman/products-module.postman_collection.json`

1. Start the server: `npm run start:dev`
2. In Postman, click **Import** and select `postman/products-module.postman_collection.json`.
3. Confirm the `baseUrl` collection variable is `http://localhost:3000`.
4. Run requests in order (1–16) to cover success and edge cases (`200/201/204/400/404`).

## Notes
- The service layer contains no HTTP/request/response objects.
- The project uses an in-memory data store (data resets when the server restarts).
