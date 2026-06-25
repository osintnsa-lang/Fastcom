import { Hono } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';
import type { CacheMiddleware } from '../middleware/cache';
import { CrudService } from '../lib/crud';

export function createProductRoutes(cache: CacheMiddleware) {
  const router = new Hono<{ Bindings: WorkerEnv }>();
  const products = new CrudService({
    tableName: 'products',
    entityName: 'Product',
    cacheKey: 'product',
    cache,
    db: {} as D1Database, // Set per-request
    allowedFields: [
      'title', 'slug', 'description', 'short_description', 'price', 'compare_at_price',
      'cost_price', 'sku', 'barcode', 'weight', 'weight_unit', 'is_active', 'is_featured',
      'is_taxable', 'category_id', 'seo_title', 'seo_description', 'og_image_url', 'meta_keywords',
    ],
    searchFields: ['title', 'slug', 'sku', 'description'],
    defaultSort: 'created_at',
    defaultSortOrder: 'desc',
  });

  // We use a middleware to inject the DB
  const withDb = async (c: any, next: any) => {
    products['config'].db = c.env.DB;
    await next();
  };

  router.get('/products', withDb, (c) => products.list(c));
  router.get('/products/:id', withDb, (c) => products.getById(c));
  router.post('/products', withDb, (c) => products.create(c));
  router.put('/products/:id', withDb, (c) => products.update(c));
  router.delete('/products/:id', withDb, (c) => products.delete(c));

  return router;
}