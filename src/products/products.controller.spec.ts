import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { ProductsController } from './products.controller.js';
import type { ProductsService } from './products.service.js';

describe('ProductsController', () => {
  let controller: ProductsController;
  let service: {
    findAll: ReturnType<typeof mock.fn>;
    findOne: ReturnType<typeof mock.fn>;
    findByCategory: ReturnType<typeof mock.fn>;
    create: ReturnType<typeof mock.fn>;
    update: ReturnType<typeof mock.fn>;
    remove: ReturnType<typeof mock.fn>;
  };

  beforeEach(() => {
    // Mock the service so controller tests verify delegation only (no data logic).
    service = {
      findAll: mock.fn(),
      findOne: mock.fn(),
      findByCategory: mock.fn(),
      create: mock.fn(),
      update: mock.fn(),
      remove: mock.fn(),
    };

    controller = new ProductsController(service as unknown as ProductsService);
  });

  it('delegates GET /products to service.findAll with parsed query filters', async () => {
    const expected = [{ id: 1 }];
    service.findAll.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await controller.findAll('jeans', true, 1000, 5000);

    assert.equal(service.findAll.mock.callCount(), 1);
    assert.deepEqual(service.findAll.mock.calls[0].arguments, [
      { category: 'jeans', inStock: true, minPrice: 1000, maxPrice: 5000 },
    ]);
    assert.deepEqual(result, expected);
  });

  it('delegates GET /products with no filters (undefined values)', async () => {
    service.findAll.mock.mockImplementation(() => Promise.resolve([]));

    await controller.findAll(undefined, undefined, undefined, undefined);

    assert.equal(service.findAll.mock.callCount(), 1);
    assert.deepEqual(service.findAll.mock.calls[0].arguments, [
      { category: undefined, inStock: undefined, minPrice: undefined, maxPrice: undefined },
    ]);
  });

  it('delegates GET /products/category/:category to service.findByCategory', async () => {
    const expected = [{ id: 1, category: 't-shirts' }];
    service.findByCategory.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await controller.findByCategory('t-shirts');

    assert.equal(service.findByCategory.mock.callCount(), 1);
    assert.deepEqual(service.findByCategory.mock.calls[0].arguments, ['t-shirts']);
    assert.deepEqual(result, expected);
  });

  it('delegates GET /products/:id to service.findOne with numeric id', async () => {
    const expected = { id: 1, name: 'Test' };
    service.findOne.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await controller.findOne(1);

    assert.equal(service.findOne.mock.callCount(), 1);
    assert.deepEqual(service.findOne.mock.calls[0].arguments, [1]);
    assert.deepEqual(result, expected);
  });

  it('delegates POST /products to service.create with DTO body', async () => {
    const dto = {
      name: 'Heavyweight Boxy Hoodie',
      description: '450gsm organic cotton fleece hoodie',
      price: 3200,
      category: 'jackets',
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Charcoal', 'Olive'],
      inStock: true,
    };
    const expected = { id: 10, ...dto };
    service.create.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await controller.create(dto);

    assert.equal(service.create.mock.callCount(), 1);
    assert.deepEqual(service.create.mock.calls[0].arguments, [dto]);
    assert.deepEqual(result, expected);
  });

  it('delegates PATCH /products/:id to service.update with id and DTO body', async () => {
    const dto = { price: 1350, inStock: false };
    const expected = { id: 1, price: 1350, inStock: false };
    service.update.mock.mockImplementation(() => Promise.resolve(expected));

    const result = await controller.update(1, dto);

    assert.equal(service.update.mock.callCount(), 1);
    assert.deepEqual(service.update.mock.calls[0].arguments, [1, dto]);
    assert.deepEqual(result, expected);
  });

  it('delegates DELETE /products/:id to service.remove with numeric id', async () => {
    service.remove.mock.mockImplementation(() => Promise.resolve(undefined));

    const result = await controller.remove(2);

    assert.equal(service.remove.mock.callCount(), 1);
    assert.deepEqual(service.remove.mock.calls[0].arguments, [2]);
    assert.equal(result, undefined);
  });
});
