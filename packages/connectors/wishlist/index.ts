import type { SvelteShopConnector } from '@svelteshop/connector-registry';
import { createWishlistRoutes } from './routes';

/**
 * Wishlist Connector
 *
 * Adds wishlist functionality:
 * - Customers can create multiple named wishlists
 * - Save products for later
 * - Check if a product is already wishlisted
 * - Admin panel with top wishlisted products widget
 */
const wishlistConnector: SvelteShopConnector = {
  id: 'wishlist',
  name: 'Wishlist',
  description: 'Customers can save products to wishlists for later purchase.',
  version: '1.0.0',
  isFirstParty: true,

  // Admin sidebar item
  sidebarItems: [
    {
      id: 'wishlist',
      label: 'Wishlists',
      icon: 'Heart',
      href: '/admin/wishlists',
      sortOrder: 50,
    },
  ],

  // Dashboard widget showing top wishlisted products
  dashboardWidgets: [
    {
      id: 'top-wishlisted',
      title: 'Top Wishlisted Products',
      component: 'TopWishlistedWidget',
      width: 'half',
      sortOrder: 30,
    },
  ],

  // Mount routes
  routePrefix: '/api',
  mountRoutes: (app) => {
    const routes = createWishlistRoutes();
    // Mount routes at the prefix
    if (typeof (app as any).route === 'function') {
      (app as any).route('/wishlist', routes);
    }
  },

  // Event handlers
  on: {
    'product.deleted': async (payload: unknown) => {
      const { productId } = payload as { productId: string };
      // Note: cleanup handled via CASCADE foreign keys in D1
      console.log(`[Wishlist] Product deleted, cascading cleanup for: ${productId}`);
    },
    'customer.deleted': async (payload: unknown) => {
      const { customerId } = payload as { customerId: string };
      console.log(`[Wishlist] Customer deleted, cascading cleanup for: ${customerId}`);
    },
  },

  // DB extension schema
  dbSchema: {
    wishlists: 'connector_wishlists',
    wishlistItems: 'connector_wishlist_items',
  },

  migrations: [
    `CREATE TABLE IF NOT EXISTS connector_wishlists (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      customer_id TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT 'Default',
      is_public INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (current_timestamp),
      updated_at TEXT NOT NULL DEFAULT (current_timestamp),
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );`,
    `CREATE TABLE IF NOT EXISTS connector_wishlist_items (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      wishlist_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      variant_id TEXT,
      added_at TEXT NOT NULL DEFAULT (current_timestamp),
      FOREIGN KEY (wishlist_id) REFERENCES connector_wishlists(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );`,
    `CREATE INDEX IF NOT EXISTS idx_wishlist_customer ON connector_wishlists(customer_id);`,
    `CREATE INDEX IF NOT EXISTS idx_wishlist_items_wishlist ON connector_wishlist_items(wishlist_id);`,
    `CREATE INDEX IF NOT EXISTS idx_wishlist_items_product ON connector_wishlist_items(product_id);`,
  ],

  defaultConfig: {
    maxWishlistsPerCustomer: 5,
    enablePublicWishlists: true,
  },
};

export default wishlistConnector;