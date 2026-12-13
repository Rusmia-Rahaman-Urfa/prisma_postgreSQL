import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service.js';
import type { CreateProductDto } from './dto/create-product.dto.js';
import type { UpdateProductDto } from './dto/update-product.dto.js';
import type { Product } from './interfaces/product.interface.js';

/** Optional filters supported by GET /products. All filters are combinable. */
export interface ProductFilters {
  category?: string;
  inStock?: boolean;
  minPrice?: number;
  maxPrice?: number;
}

/**
 * ProductsService owns product data access and business logic.
 *
 * It intentionally has no HTTP/request/response dependencies; the controller
 * handles transport concerns and delegates data operations here.
 */
@Injectable()
export class ProductsService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Returns all products, optionally filtered by category/inStock/price range.
   * Filters are optional and combinable; no-match returns an empty array.
   */
  async findAll(filters: ProductFilters = {}): Promise<Product[]> {
    const { category, inStock, minPrice, maxPrice } = filters;

    const where: Prisma.ProductWhereInput = {};

    if (category !== undefined) {
      where.category = { equals: category, mode: 'insensitive' };
    }

    if (inStock !== undefined) {
      where.inStock = inStock;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) {
        where.price.gte = minPrice;
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice;
      }
    }

    return this.prisma.product.findMany({ where, orderBy: { id: 'asc' } });
  }

  /**
   * Returns a single product by ID.
   * Throws NotFoundException when the product does not exist.
   */
  async findOne(id: number): Promise<Product> {
    const product = await this.prisma.product.findUnique({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return product;
  }

  /**
   * Returns products in the given category.
   * Unknown categories return an empty array (not a 404).
   */
  async findByCategory(category: string): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: { category: { equals: category, mode: 'insensitive' } },
      orderBy: { id: 'asc' },
    });
  }

  /**
   * Creates a new product and returns the created record.
   */
  async create(dto: CreateProductDto): Promise<Product> {
    return this.prisma.product.create({ data: dto });
  }

  /**
   * Partially updates an existing product.
   * Only provided fields are changed; untouched fields are preserved.
   */
  async update(id: number, dto: UpdateProductDto): Promise<Product> {
    try {
      return await this.prisma.product.update({
        where: { id },
        data: dto,
      });
    } catch (error) {
      if (this.isNotFoundError(error)) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      throw error;
    }
  }

  /**
   * Removes a product by ID.
   * Throws NotFoundException when the product does not exist.
   */
  async remove(id: number): Promise<void> {
    try {
      await this.prisma.product.delete({ where: { id } });
    } catch (error) {
      if (this.isNotFoundError(error)) {
        throw new NotFoundException(`Product with ID ${id} not found`);
      }
      throw error;
    }
  }

  private isNotFoundError(error: unknown): boolean {
    return (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    );
  }
}
