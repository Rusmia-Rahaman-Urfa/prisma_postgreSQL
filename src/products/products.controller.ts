import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseBoolPipe,
  ParseFloatPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import type { Product } from './interfaces/product.interface.js';
import { ProductsService } from './products.service.js';

/**
 * ProductsController exposes the /products HTTP API.
 *
 * It contains no business/data logic: it only parses/validates transport input
 * and delegates to ProductsService.
 */
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  /**
   * GET /products
   * Returns all products, optionally filtered by query parameters.
   * Filters are optional and combinable.
   */
  @Get()
  async findAll(
    @Query('category') category?: string,
    @Query('inStock', new ParseBoolPipe({ optional: true })) inStock?: boolean,
    @Query('minPrice', new ParseFloatPipe({ optional: true })) minPrice?: number,
    @Query('maxPrice', new ParseFloatPipe({ optional: true })) maxPrice?: number,
  ): Promise<Product[]> {
    return this.productsService.findAll({ category, inStock, minPrice, maxPrice });
  }

  /**
   * GET /products/category/:category
   * Declared before /products/:id so "category" is not swallowed as an :id.
   */
  @Get('category/:category')
  async findByCategory(@Param('category') category: string): Promise<Product[]> {
    return this.productsService.findByCategory(category);
  }

  /**
   * GET /products/:id
   * ParseIntPipe rejects non-numeric IDs with HTTP 400.
   */
  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productsService.findOne(id);
  }

  /**
   * POST /products
   * Creates a product and returns HTTP 201 with the created resource.
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createProductDto: CreateProductDto): Promise<Product> {
    return this.productsService.create(createProductDto);
  }

  /**
   * PATCH /products/:id
   * Partially updates a product and returns the updated resource.
   */
  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateProductDto: UpdateProductDto,
  ): Promise<Product> {
    return this.productsService.update(id, updateProductDto);
  }

  /**
   * DELETE /products/:id
   * Removes a product and returns HTTP 204 with no content.
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.productsService.remove(id);
  }
}
