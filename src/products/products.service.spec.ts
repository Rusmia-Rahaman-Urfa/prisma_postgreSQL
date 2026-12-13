import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { ProductsService } from './products.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

type MockFn = ReturnType<typeof mock.fn>;

type PrismaMock = {
  product: {
    findMany: MockFn;
    findUnique: MockFn;
    create: MockFn;
    update: MockFn;
    delete: MockFn;
  };
};

describe('ProductsService', () => {
  let service: ProductsService;
  let prisma: PrismaMock;

  const sampleProduct = {
    id: 1,
    name: 'Classic Crew Neck T-Shirt',
    description: 'Soft cotton crew neck tee for everyday wear.',
    price: 799,
    category: 't-shirts',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Black', 'Navy'],
    inStock: true,
  };

  beforeEach(() => {
    prisma = {
      product: {
        findMany: mock.fn(),
        findUnique: mock.fn(),
        create: mock.fn(),
        update: mock.fn(),
        delete: mock.fn(),
      },
    };

    service = new ProductsService(prisma as unknown as PrismaService);
  });

  it('findAll() returns all products with no filters', async () => {
    const expected = [sampleProduct];
    prisma.product.findMany.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await service.findAll();

    assert.deepEqual(prisma.product.findMany.mock.calls[0].arguments, [
      { where: {}, orderBy: { id: 'asc' } },
    ]);
    assert.deepEqual(result, expected);
  });

  it('findAll() applies combinable filters (case-insensitive category, inStock, price range)', async () => {
    prisma.product.findMany.mock.mockImplementation(() => Promise.resolve([]));

    await service.findAll({
      category: 'JACKETS',
      inStock: true,
      minPrice: 2000,
      maxPrice: 6000,
    });

    assert.deepEqual(prisma.product.findMany.mock.calls[0].arguments, [
      {
        where: {
          category: { equals: 'JACKETS', mode: 'insensitive' },
          inStock: true,
          price: { gte: 2000, lte: 6000 },
        },
        orderBy: { id: 'asc' },
      },
    ]);
  });

  it('findAll() returns an empty array when nothing matches', async () => {
    prisma.product.findMany.mock.mockImplementation(() => Promise.resolve([]));

    const result = await service.findAll({ category: 'jeans', minPrice: 99999 });

    assert.deepEqual(result, []);
  });

  it('findOne() returns the product for a valid ID', async () => {
    prisma.product.findUnique.mock.mockImplementation(() => Promise.resolve(sampleProduct));

    const result = await service.findOne(1);

    assert.deepEqual(prisma.product.findUnique.mock.calls[0].arguments, [{ where: { id: 1 } }]);
    assert.deepEqual(result, sampleProduct);
  });

  it('findOne() throws NotFoundException for an unknown ID', async () => {
    prisma.product.findUnique.mock.mockImplementation(() => Promise.resolve(null));

    await assert.rejects(() => service.findOne(999), NotFoundException);
    await assert.rejects(() => service.findOne(999), {
      message: 'Product with ID 999 not found',
    });
  });

  it('findByCategory() returns matching products (case-insensitive)', async () => {
    prisma.product.findMany.mock.mockImplementation(() => Promise.resolve([sampleProduct]));

    const result = await service.findByCategory('T-Shirts');

    assert.deepEqual(prisma.product.findMany.mock.calls[0].arguments, [
      {
        where: { category: { equals: 'T-Shirts', mode: 'insensitive' } },
        orderBy: { id: 'asc' },
      },
    ]);
    assert.deepEqual(result, [sampleProduct]);
  });

  it('findByCategory() returns empty array for an unknown category', async () => {
    prisma.product.findMany.mock.mockImplementation(() => Promise.resolve([]));

    const result = await service.findByCategory('shoes');

    assert.deepEqual(result, []);
  });

  it('create() persists and returns the created product', async () => {
    const dto = {
      name: 'Heavyweight Boxy Hoodie',
      description: '450gsm organic cotton fleece hoodie',
      price: 3200,
      category: 'jackets',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Charcoal', 'Olive'],
      inStock: true,
    };
    const created = { id: 10, ...dto };
    prisma.product.create.mock.mockImplementation(() => Promise.resolve(created));

    const result = await service.create(dto);

    assert.deepEqual(prisma.product.create.mock.calls[0].arguments, [{ data: dto }]);
    assert.deepEqual(result, created);
  });

  it('update() partially updates and returns the updated product', async () => {
    const updated = { ...sampleProduct, price: 1450 };
    prisma.product.update.mock.mockImplementation(() => Promise.resolve(updated));

    const result = await service.update(1, { price: 1450 });

    assert.deepEqual(prisma.product.update.mock.calls[0].arguments, [
      { where: { id: 1 }, data: { price: 1450 } },
    ]);
    assert.deepEqual(result, updated);
  });

  it('update() throws NotFoundException when the product does not exist', async () => {
    prisma.product.update.mock.mockImplementation(() =>
      Promise.reject(
        new Prisma.PrismaClientKnownRequestError('Not found', {
          code: 'P2025',
          clientVersion: '6.19.0',
        }),
      ),
    );

    await assert.rejects(() => service.update(999, { price: 1450 }), NotFoundException);
    await assert.rejects(() => service.update(999, { price: 1450 }), {
      message: 'Product with ID 999 not found',
    });
  });

  it('remove() deletes the product', async () => {
    prisma.product.delete.mock.mockImplementation(() => Promise.resolve(sampleProduct));

    await service.remove(2);

    assert.deepEqual(prisma.product.delete.mock.calls[0].arguments, [{ where: { id: 2 } }]);
  });

  it('remove() throws NotFoundException when the product does not exist', async () => {
    prisma.product.delete.mock.mockImplementation(() =>
      Promise.reject(
        new Prisma.PrismaClientKnownRequestError('Not found', {
          code: 'P2025',
          clientVersion: '6.19.0',
        }),
      ),
    );

    await assert.rejects(() => service.remove(999), NotFoundException);
    await assert.rejects(() => service.remove(999), {
      message: 'Product with ID 999 not found',
    });
  });
});
