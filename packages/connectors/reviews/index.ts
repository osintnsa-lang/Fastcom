import type { SvelteShopConnector } from '@svelteshop/connector-registry';
import { createReviewRoutes } from './routes';

/**
 * Reviews & Ratings Connector
 *
 * Adds product review functionality on top of the core `reviews` table:
 * - Customers can submit ratings and written reviews
 * - Product rating aggregation and distribution
 * - Helpful/unhelpful voting on reviews
 * - Admin moderation (approve/reject) with audit logs
 * - Duplicate and ownership guards
 */
const reviewsConnector: SvelteShopConnector = {
  id: 'reviews',
  name: 'Reviews & Ratings',
  description: 'Collect and moderate customer product reviews with ratings, helpful votes, and aggregation.',
  version: '1.0.0',
  isFirstParty: true,

  // Admin sidebar item
  sidebarItems: [
    {
      id: 'reviews',
      label: 'Reviews',
      icon: 'Star',
      href: '/admin/reviews',
      sortOrder: 45,
    },
  ],

  // Dashboard widget showing recent reviews awaiting moderation
  dashboardWidgets: [
    {
      id: 'reviews-awaiting-moderation',
      title: 'Reviews Awaiting Moderation',
      component: 'ReviewsAwaitingModerationWidget',
      width: 'half',
      sortOrder: 25,
    },
  ],

  // Mount routes
  routePrefix: '/api',
  mountRoutes: (app) => {
    const routes = createReviewRoutes();
    if (typeof (app as any).route === 'function') {
      (app as any).route('/reviews', routes);
    }
  },

  // Event handlers
  on: {
    'product.deleted': async (payload: unknown) => {
      const { productId } = payload as { productId: string };
      // Note: core reviews and connector extension rows are cleaned up via CASCADE foreign keys
      console.log(`[Reviews] Product deleted, cascading cleanup for: ${productId}`);
    },
    'customer.deleted': async (payload: unknown) => {
      const { customerId } = payload as { customerId: string };
      console.log(`[Reviews] Customer deleted, cascading cleanup for: ${customerId}`);
    },
    'review.created': async (payload: unknown) => {
      const review = payload as { productId: string; rating: number };
      console.log(`[Reviews] New review created for product ${review.productId} with rating ${review.rating}`);
    },
  },

  // DB extension schema — extension tables for core reviews
  dbSchema: {
    reviewVotes: 'connector_review_votes',
    reviewModerationLogs: 'connector_review_moderation_logs',
  },

  migrations: [
    `CREATE TABLE IF NOT EXISTS connector_review_votes (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      review_id TEXT NOT NULL,
      customer_id TEXT NOT NULL,
      vote_type TEXT NOT NULL CHECK(vote_type IN ('helpful', 'unhelpful')),
      created_at TEXT NOT NULL DEFAULT (current_timestamp),
      updated_at TEXT NOT NULL DEFAULT (current_timestamp),
      FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
      UNIQUE(review_id, customer_id)
    );`,
    `CREATE INDEX IF NOT EXISTS idx_review_votes_review ON connector_review_votes(review_id);`,
    `CREATE INDEX IF NOT EXISTS idx_review_votes_customer ON connector_review_votes(customer_id);`,
    `CREATE TABLE IF NOT EXISTS connector_review_moderation_logs (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      review_id TEXT NOT NULL,
      admin_id TEXT NOT NULL,
      action TEXT NOT NULL CHECK(action IN ('approved', 'rejected', 'edited')),
      reason TEXT,
      created_at TEXT NOT NULL DEFAULT (current_timestamp),
      updated_at TEXT NOT NULL DEFAULT (current_timestamp),
      FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE
    );`,
    `CREATE INDEX IF NOT EXISTS idx_review_moderation_logs_review ON connector_review_moderation_logs(review_id);`,
  ],

  defaultConfig: {
    requireApproval: true,
    allowGuestReviews: false,
    maxReviewsPerProductPerCustomer: 1,
  },
};

export default reviewsConnector;
