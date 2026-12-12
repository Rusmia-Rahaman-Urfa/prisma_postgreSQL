import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const products = [
  {
    id: 1,
    name: 'Classic Crew Neck T-Shirt',
    description: 'Soft cotton crew neck tee for everyday wear.',
    price: 799,
    category: 't-shirts',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['White', 'Black', 'Navy'],
    inStock: true,
  },
  {
    id: 2,
    name: 'Graphic Print T-Shirt',
    description: 'Relaxed-fit tee with a bold front graphic print.',
    price: 999,
    category: 't-shirts',
    sizes: ['S', 'M', 'L'],
    colors: ['Black', 'Olive'],
    inStock: true,
  },
  {
    id: 3,
    name: 'Oversized V-Neck T-Shirt',
    description: 'Lightweight oversized V-neck t-shirt with a draped fit.',
    price: 1199,
    category: 't-shirts',
    sizes: ['M', 'L', 'XL'],
    colors: ['Beige', 'Charcoal'],
    inStock: false,
  },
  {
    id: 4,
    name: 'Slim Fit Denim Jeans',
    description: 'Stretch denim jeans with a modern slim silhouette.',
    price: 2499,
    category: 'jeans',
    sizes: ['30', '32', '34', '36'],
    colors: ['Indigo', 'Black'],
    inStock: true,
  },
  {
    id: 5,
    name: 'Relaxed Straight Jeans',
    description: 'Classic straight-leg jeans with a comfortable relaxed fit.',
    price: 2799,
    category: 'jeans',
    sizes: ['30', '32', '34', '36', '38'],
    colors: ['Light Blue', 'Dark Wash'],
    inStock: false,
  },
  {
    id: 6,
    name: 'Distressed Skinny Jeans',
    description: 'Skinny jeans with subtle distressing and tapered ankles.',
    price: 3199,
    category: 'jeans',
    sizes: ['28', '30', '32', '34'],
    colors: ['Grey', 'Black'],
    inStock: true,
  },
  {
    id: 7,
    name: 'Classic Bomber Jacket',
    description: 'Lightly padded bomber jacket with ribbed cuffs and hem.',
    price: 4499,
    category: 'jackets',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Black', 'Olive'],
    inStock: true,
  },
  {
    id: 8,
    name: 'Lightweight Windbreaker Jacket',
    description: 'Water-resistant windbreaker for layering in transitional weather.',
    price: 3599,
    category: 'jackets',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Navy', 'Red'],
    inStock: true,
  },
  {
    id: 9,
    name: 'Denim Trucker Jacket',
    description: 'Sturdy denim trucker jacket with button-front closure.',
    price: 5299,
    category: 'jackets',
    sizes: ['M', 'L', 'XL'],
    colors: ['Blue', 'Washed Black'],
    inStock: false,
  },
];

async function main() {
  await prisma.product.deleteMany();

  await prisma.product.createMany({
    data: products,
  });

  // Realign the autoincrement sequence so new creates get IDs after the seeded rows.
  await prisma.$executeRawUnsafe(
    `SELECT setval(pg_get_serial_sequence('"Product"', 'id'), (SELECT MAX(id) FROM "Product"))`,
  );

  console.log(`Seeded ${products.length} products.`);
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
