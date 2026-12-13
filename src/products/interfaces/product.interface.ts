/**
 * Product domain model for the in-memory apparel catalog.
 *
 * This interface defines the shape of product records stored and returned by
 * ProductsService. It is intentionally free of Nest/HTTP concerns.
 */
export interface Product {
  /** Unique numeric identifier assigned by the service. */
  id: number;
  /** Human-readable product name. */
  name: string;
  /** Short product description. */
  description: string;
  /** Product price (numeric, in the app's base currency units). */
  price: number;
  /** Apparel category (e.g. t-shirts, jeans, jackets). */
  category: string;
  /** Available size options. */
  sizes: string[];
  /** Available color options. */
  colors: string[];
  /** Whether the product is currently in stock. */
  inStock: boolean;
}
