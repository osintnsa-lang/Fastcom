import { z } from 'zod';

// ============================================================
// Wishlist Validations
// ============================================================

/** Schema for creating a new wishlist */
export const createWishlistSchema = z.object({
  customerId: z.string().min(1, 'Customer ID is required'),
  name: z.string().max(255).default('Default'),
  isPublic: z.boolean().default(false),
});

/** Schema for updating a wishlist */
export const updateWishlistSchema = z.object({
  name: z.string().max(255).optional(),
  isPublic: z.boolean().optional(),
});

/** Schema for adding an item to a wishlist */
export const addWishlistItemSchema = z.object({
  wishlistId: z.string().min(1, 'Wishlist ID is required'),
  productId: z.string().min(1, 'Product ID is required'),
  variantId: z.string().optional(),
});

/** Schema for checking if products are in a wishlist */
export const checkWishlistSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  customerId: z.string().min(1, 'Customer ID is required'),
});