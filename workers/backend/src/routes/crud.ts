import { Hono } from 'hono';
import type { WorkerEnv, EntityCacheKey } from '@svelteshop/schema';
import type { CacheMiddleware } from '../middleware/cache';
import { CrudService } from '../lib/crud';

type GetCache = () => CacheMiddleware;

/**
 * Register CRUD routes for all entities.
 * Routes are defined eagerly; cache is accessed lazily via getCache().
 * Each entity gets: GET /, GET /:id, POST /, PUT /:id, DELETE /:id
 */
export function createCrudRoutes(router: Hono<{ Bindings: WorkerEnv }>, getCache: GetCache): void {
  const entities = [
    {
      path: 'products',
      tableName: 'products',
      searchFields: ['title', 'slug', 'sku', 'description'],
      cacheKey: 'product' as const,
      allowedFields: [
        'title', 'slug', 'description', 'short_description', 'price', 'compare_at_price',
        'cost_price', 'sku', 'barcode', 'weight', 'weight_unit', 'is_active', 'is_featured',
        'is_taxable', 'category_id', 'seo_title', 'seo_description', 'og_image_url', 'meta_keywords',
      ],
    },
    {
      path: 'categories',
      tableName: 'categories',
      searchFields: ['name', 'slug', 'description'],
      cacheKey: 'category' as const,
      allowedFields: [
        'name', 'slug', 'description', 'parent_id', 'image_url', 'sort_order',
        'is_active', 'seo_title', 'seo_description',
      ],
    },
    {
      path: 'customers',
      tableName: 'customers',
      searchFields: ['email', 'first_name', 'last_name', 'phone'],
      cacheKey: 'customer' as const,
      allowedFields: ['email', 'phone', 'first_name', 'last_name', 'is_guest', 'is_active'],
    },
    {
      path: 'orders',
      tableName: 'orders',
      searchFields: ['order_number', 'email'],
      cacheKey: 'order' as const,
      allowedFields: [
        'status', 'payment_status', 'fulfillment_status', 'tracking_number',
        'notes', 'internal_notes', 'shipped_at', 'delivered_at',
      ],
    },
    {
      path: 'coupons',
      tableName: 'coupons',
      searchFields: ['code', 'description'],
      cacheKey: 'coupon' as const,
      allowedFields: [
        'code', 'description', 'discount_type', 'discount_value', 'min_order_amount',
        'max_uses', 'used_count', 'max_uses_per_customer', 'is_active',
        'starts_at', 'expires_at', 'applies_to',
      ],
    },
    {
      path: 'pages',
      tableName: 'pages',
      searchFields: ['title', 'slug'],
      cacheKey: 'page' as const,
      allowedFields: ['title', 'slug', 'content', 'meta_description', 'is_published', 'published_at', 'sort_order'],
    },
    {
      path: 'blog-posts',
      tableName: 'blog_posts',
      searchFields: ['title', 'slug', 'excerpt'],
      cacheKey: 'blog' as const,
      allowedFields: [
        'title', 'slug', 'excerpt', 'content', 'featured_image_url',
        'is_published', 'published_at', 'author_name', 'seo_title', 'seo_description',
      ],
    },
    {
      path: 'services',
      tableName: 'services',
      searchFields: ['title', 'slug'],
      cacheKey: 'service' as const,
      allowedFields: [
        'title', 'slug', 'description', 'price', 'duration_minutes',
        'is_active', 'max_bookings_per_slot', 'buffer_minutes',
      ],
    },
    {
      path: 'bookings',
      tableName: 'bookings',
      searchFields: ['customer_name', 'customer_email'],
      cacheKey: 'service' as const,
      allowedFields: [
        'status', 'notes', 'start_time', 'end_time', 'customer_name',
        'customer_email', 'customer_phone',
      ],
    },
    {
      path: 'media',
      tableName: 'media',
      searchFields: ['filename', 'original_name', 'alt'],
      cacheKey: 'media' as const,
      allowedFields: [
        'filename', 'original_name', 'mime_type', 'size', 'url', 'alt', 'width', 'height', 'folder',
      ],
    },
    {
      path: 'settings',
      tableName: 'settings',
      searchFields: ['key', 'group'],
      cacheKey: 'setting' as const,
      allowedFields: ['key', 'value', 'group', 'is_encrypted'],
    },
    {
      path: 'shipping-zones',
      tableName: 'shipping_zones',
      searchFields: ['name'],
      cacheKey: 'setting' as const,
      allowedFields: ['name', 'countries', 'regions'],
    },
    {
      path: 'tax-rates',
      tableName: 'tax_rates',
      searchFields: ['name', 'country', 'state'],
      cacheKey: 'setting' as const,
      allowedFields: ['name', 'country', 'state', 'city', 'zip_code', 'rate', 'is_active', 'priority'],
    },
    {
      path: 'payment-gateways',
      tableName: 'payment_gateways',
      searchFields: ['code', 'name'],
      cacheKey: 'setting' as const,
      allowedFields: ['code', 'name', 'is_active', 'config', 'sort_order'],
    },
    {
      path: 'email-templates',
      tableName: 'email_templates',
      searchFields: ['name', 'slug', 'subject'],
      cacheKey: 'setting' as const,
      allowedFields: ['name', 'slug', 'subject', 'body_html', 'body_text', 'variables'],
    },
    {
      path: 'webhooks',
      tableName: 'webhooks',
      searchFields: ['name', 'url'],
      cacheKey: 'setting' as const,
      allowedFields: ['name', 'url', 'events', 'secret', 'is_active'],
    },
    {
      path: 'reviews',
      tableName: 'reviews',
      searchFields: ['title', 'body'],
      cacheKey: 'product' as const,
      allowedFields: ['product_id', 'customer_id', 'order_id', 'rating', 'title', 'body', 'is_approved'],
    },
    {
      path: 'wallet-transactions',
      tableName: 'wallet_transactions',
      searchFields: ['type', 'reference', 'description'],
      cacheKey: 'customer' as const,
      allowedFields: ['customer_id', 'type', 'amount', 'balance', 'reference', 'description'],
    },
    {
      path: 'shipping-rules',
      tableName: 'shipping_rules',
      searchFields: ['name'],
      cacheKey: 'setting' as const,
      allowedFields: ['zone_id', 'name', 'type', 'rate', 'min_weight', 'max_weight', 'min_order_amount', 'max_order_amount'],
    },
    {
      path: 'order-items',
      tableName: 'order_items',
      searchFields: ['product_name', 'sku'],
      cacheKey: 'order' as const,
      allowedFields: ['order_id', 'product_id', 'variant_id', 'product_name', 'variant_name', 'sku', 'quantity', 'unit_price', 'total_price', 'image_url'],
    },
    {
      path: 'product-variants',
      tableName: 'product_variants',
      searchFields: ['name', 'sku'],
      cacheKey: 'product' as const,
      allowedFields: ['product_id', 'name', 'sku', 'price', 'compare_at_price', 'weight', 'is_active', 'sort_order'],
    },
    {
      path: 'product-images',
      tableName: 'product_images',
      searchFields: ['alt'],
      cacheKey: 'product' as const,
      allowedFields: ['product_id', 'url', 'alt', 'sort_order', 'is_primary'],
    },
    {
      path: 'inventory',
      tableName: 'inventory',
      searchFields: [],
      cacheKey: 'product' as const,
      allowedFields: ['product_id', 'variant_id', 'quantity', 'low_stock_threshold', 'is_tracked'],
    },
    {
      path: 'customer-addresses',
      tableName: 'customer_addresses',
      searchFields: ['label', 'city', 'country'],
      cacheKey: 'customer' as const,
      allowedFields: ['customer_id', 'label', 'first_name', 'last_name', 'company', 'address_line_1', 'address_line_2', 'city', 'state', 'postal_code', 'country', 'phone', 'is_default', 'is_billing'],
    },
  ];

  for (const entity of entities) {
    // GET /{path}
    router.get(`/${entity.path}`, async (c) => {
      const crud = new CrudService({
        tableName: entity.tableName,
        entityName: entity.path,
        cacheKey: entity.cacheKey,
        cache: getCache(),
        db: c.env.DB,
        allowedFields: entity.allowedFields,
        searchFields: entity.searchFields,
      });
      const result = await crud.list(c as any);
      return c.json(result);
    });

    // GET /{path}/:id
    router.get(`/${entity.path}/:id`, async (c) => {
      const crud = new CrudService({
        tableName: entity.tableName,
        entityName: entity.path,
        cacheKey: entity.cacheKey,
        cache: getCache(),
        db: c.env.DB,
        allowedFields: entity.allowedFields,
        searchFields: entity.searchFields,
      });
      const result = await crud.getById(c as any);
      if (!result.success) {
        return c.json(result, 404);
      }
      return c.json(result);
    });

    // POST /{path}
    router.post(`/${entity.path}`, async (c) => {
      const crud = new CrudService({
        tableName: entity.tableName,
        entityName: entity.path,
        cacheKey: entity.cacheKey,
        cache: getCache(),
        db: c.env.DB,
        allowedFields: entity.allowedFields,
        searchFields: entity.searchFields,
      });
      const result = await crud.create(c as any);
      if (!result.success) {
        return c.json(result, 400);
      }
      return c.json(result, 201);
    });

    // PUT /{path}/:id
    router.put(`/${entity.path}/:id`, async (c) => {
      const crud = new CrudService({
        tableName: entity.tableName,
        entityName: entity.path,
        cacheKey: entity.cacheKey,
        cache: getCache(),
        db: c.env.DB,
        allowedFields: entity.allowedFields,
        searchFields: entity.searchFields,
      });
      const result = await crud.update(c as any);
      if (!result.success) {
        const status = result.error?.code === 'NOT_FOUND' ? 404 : 400;
        return c.json(result, status);
      }
      return c.json(result);
    });

    // DELETE /{path}/:id
    router.delete(`/${entity.path}/:id`, async (c) => {
      const crud = new CrudService({
        tableName: entity.tableName,
        entityName: entity.path,
        cacheKey: entity.cacheKey,
        cache: getCache(),
        db: c.env.DB,
        allowedFields: entity.allowedFields,
        searchFields: entity.searchFields,
      });
      const result = await crud.delete(c as any);
      if (!result.success) {
        return c.json(result, 404);
      }
      return c.json(result);
    });
  }
}