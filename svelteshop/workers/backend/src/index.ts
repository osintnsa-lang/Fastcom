import { Hono } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';
import { registry } from '@svelteshop/connector-registry';
import { registerFirstPartyConnectors } from '@svelteshop/connectors';
import type { CacheMiddleware } from './middleware/cache';
import { createCacheMiddleware } from './middleware/cache';
import { authMiddleware, corsMiddleware, errorHandler } from './middleware/auth';
import { createCrudRoutes } from './routes/crud';
import { createIntegrationRoutes } from './routes/integrations';

// ============================================================
// Initialize App
// ============================================================

const app = new Hono<{ Bindings: WorkerEnv }>();

// Global middleware
app.use('*', errorHandler());
app.use('*', corsMiddleware());
app.use('/api/*', authMiddleware());

// ============================================================
// Health Check
// ============================================================

app.get('/health', (c) => {
  return c.json({
    success: true,
    data: {
      status: 'ok',
      timestamp: new Date().toISOString(),
      version: '0.1.0',
      environment: c.env.ENVIRONMENT ?? 'development',
    },
  });
});

// ============================================================
// Cache Management
// ============================================================

let cacheInstance: ReturnType<typeof createCacheMiddleware> | null = null;

app.use('/api/*', async (c, next) => {
  if (!cacheInstance) {
    cacheInstance = createCacheMiddleware(c.env);
  }
  c.set('cache', cacheInstance);
  c.set('registry', registry);
  await next();
});

// ============================================================
// API Routes
// ============================================================

// Register CRUD routes for all entities
const api = new Hono<{ Bindings: WorkerEnv }>();

api.use('*', async (c, next) => {
  if (!cacheInstance) {
    cacheInstance = createCacheMiddleware(c.env);
  }
  await next();
});

// Mount CRUD routes
api.use('*', async (c, next) => {
  if (!cacheInstance) {
    cacheInstance = createCacheMiddleware(c.env);
  }
  // Create CRUD routes lazily (once)
  if (!api.routes || api.routes.length === 0) {
    createCrudRoutes(api, cacheInstance!);
  }
  await next();
});

// Mount integration routes
const integrations = createIntegrationRoutes();
api.route('/integrations', integrations);
api.route('/analytics', integrations);

// ============================================================
// Connector Routes
// ============================================================

api.get('/connectors', async (c) => {
  const serialized = registry.serialize();
  return c.json({ success: true, data: serialized });
});

api.post('/connectors/:id/activate', async (c) => {
  const id = c.req.param('id');
  try {
    await registry.activate(id);
    return c.json({ success: true, data: { id, active: true } });
  } catch (err) {
    return c.json(
      {
        success: false,
        error: {
          code: 'ACTIVATION_FAILED',
          message: err instanceof Error ? err.message : 'Failed to activate connector',
        },
      },
      400,
    );
  }
});

api.post('/connectors/:id/deactivate', async (c) => {
  const id = c.req.param('id');
  try {
    await registry.deactivate(id);
    return c.json({ success: true, data: { id, active: false } });
  } catch (err) {
    return c.json(
      {
        success: false,
        error: {
          code: 'DEACTIVATION_FAILED',
          message: err instanceof Error ? err.message : 'Failed to deactivate connector',
        },
      },
      400,
    );
  }
});

// ============================================================
// Cache Control Endpoints
// ============================================================

api.post('/cache/clear', async (c) => {
  if (!cacheInstance) {
    cacheInstance = createCacheMiddleware(c.env);
  }
  await cacheInstance.clearAll();
  return c.json({ success: true, data: { message: 'Cache cleared' } });
});

api.post('/cache/invalidate', async (c) => {
  const body = await c.req.json<{ tag: string }>();
  if (!body.tag) {
    return c.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'tag is required' } },
      400,
    );
  }
  if (!cacheInstance) {
    cacheInstance = createCacheMiddleware(c.env);
  }
  await cacheInstance.invalidateCache(body.tag);
  return c.json({ success: true, data: { message: `Cache invalidated for tag: ${body.tag}` } });
});

// Mount API routes
app.route('/api', api);

// ============================================================
// Worker Entry Point
// ============================================================

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    // Initialize first-party connectors on first request
    if (!cacheInstance) {
      registerFirstPartyConnectors();
    }

    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<WorkerEnv>;

// Export types for RPC usage by other workers
export type AppType = typeof api;