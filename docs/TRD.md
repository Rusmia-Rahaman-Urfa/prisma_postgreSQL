# Technical Requirements Document (TRD): NestJS Products Module

## 1. Overview & Architecture
Build an in-memory RESTful **Products Module** in NestJS demonstrating modular architecture, Dependency Injection (DI), route parameters, query parameter parsing via pipes, and request body DTOs.

### Architectural Boundaries
* **Module (`ProductsModule`)**: Encapsulates `ProductsController` and `ProductsService`, and is imported into `AppModule`.
* **Controller (`ProductsController`)**: Handles HTTP routing, parameter extraction (`@Param`, `@Query`, `@Body`), built-in/custom validation pipes, and HTTP status codes (`@HttpCode`). Contains **zero business or data-manipulation logic**.
* **Service (`ProductsService`)**: Owns the in-memory data store, ID generation, filtering, CRUD operations, and throws NestJS `NotFoundException` when records are missing. Contains **zero HTTP request/response objects (`req`, `res`)**.

---

## 2. Directory Structure
Generated via Nest CLI (`nest g module products`, `nest g controller products`, `nest g service products`):
```text
src/
├── app.module.ts
├── main.ts
└── products/
    ├── dto/
    │   ├── create-product.dto.ts
    │   └── update-product.dto.ts
    ├── interfaces/
    │   └── product.interface.ts
    ├── products.controller.ts
    ├── products.service.ts
    └── products.module.ts