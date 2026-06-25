import type { SvelteShopConnector } from '@svelteshop/connector-registry';

/**
 * Example: Wishlist Connector
 *
 * Demonstrates the connector pattern for SvelteShop Admin.
 * Adds wishlist functionality to the storefront and admin panel.
 *
 * To activate: registry.activate('wishlist')
 */
const wishlistConnector: SvelteShopConnector = {
  id: 'wishlist',
  name: 'Wishlist',
  description: 'Adds wishlist functionality — customers can save products for later.',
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

  // Event handlers
  on: {
    'product.deleted': async (payload) => {
      // Auto-remove deleted products from all wishlists
      console.log(`[Wishlist] Cleaning up wishlists for deleted product:`, payload);
    },
    'customer.deleted': async (payload) => {
      // Auto-remove deleted customer's wishlists
      console.log(`[Wishlist] Cleaning up wishlists for deleted customer:`, payload);
    },
  },

  // DB extension (separate table, no core changes)
  dbSchema: {
    // In a real connector, this would contain Drizzle table definitions
    // e.g. wishlists, wishlist_items tables
  },

  migrations: [
    // SQL strings or paths to migration files
    `CREATE TABLE IF NOT EXISTS wishlists (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      customer_id TEXT NOT NULL,
      name TEXT DEFAULT 'Default',
      is_public INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (current_timestamp),
      updated_at TEXT DEFAULT (current_timestamp),
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
    );`,
    `CREATE TABLE IF NOT EXISTS wishlist_items (
      id TEXT PRIMARY KEY DEFAULT (hex(randomblob(16))),
      wishlist_id TEXT NOT NULL,
      product_id TEXT NOT NULL,
      variant_id TEXT,
      added_at TEXT DEFAULT (current_timestamp),
      FOREIGN KEY (wishlist_id) REFERENCES wishlists(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );`,
  ],

  configSchema: {
    // Zod-based config schema
    // maxWishlistsPerCustomer: z.number().int().positive().default(5),
    // enablePublicWishlists: z.boolean().default(true),
  },

  defaultConfig: {
    maxWishlistsPerCustomer: 5,
    enablePublicWishlists: true,
  },
};

export default wishlistConnector;