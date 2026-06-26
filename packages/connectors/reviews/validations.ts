import { z } from 'zod';

// ============================================================
// Reviews & Ratings Validations
// ============================================================

const idSchema = z.string().min(1, 'ID is required');

/** Schema for submitting a new product review */
export const createReviewSchema = z.object({
  productId: idSchema,
  orderId: idSchema.optional(),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating must be at most 5'),
  title: z.string().max(255).optional(),
  body: z.string().max(2000).optional(),
});

/** Schema for updating an existing review (customer-owned) */
export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().max(255).optional(),
  body: z.string().max(2000).optional(),
});

/** Schema for admin moderation of a review */
export const moderateReviewSchema = z.object({
  isApproved: z.boolean(),
  reason: z.string().max(500).optional(),
});

/** Schema for casting a helpful/unhelpful vote on a review */
export const voteReviewSchema = z.object({
  voteType: z.enum(['helpful', 'unhelpful']),
});

/** Query schema for listing reviews */
export const listReviewsQuerySchema = z.object({
  productId: idSchema.optional(),
  customerId: idSchema.optional(),
  status: z.enum(['approved', 'pending', 'all']).default('approved'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(['newest', 'oldest', 'highest', 'lowest', 'helpful']).default('newest'),
});
