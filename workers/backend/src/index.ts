import { Hono } from 'hono';
import type { WorkerEnv } from '@svelteshop/schema';
import { registry } from '@svelteshop/connector-registry';
import { registerFirstPartyConnectors } from '@svelteshop/connectors';
import { createCacheMiddleware, type CacheMiddleware } from './middleware/cache';
import { authMiddleware, requireAuth, corsMiddleware, errorHandler, type AuthVariables } from './middleware/auth';
import { createCrudRoutes } from './routes/crud';
import { createIntegrationRoutes } from './routes/integrations';
import { createAuthRoutes } from './routes/auth';
import { createWishlistRoutes } from '@svelteshop/connectors/wishlist/routes';
import { createReviewRoutes } from '@svelteshop/connectors/reviews/routes';

// ============================================================
// Hono App Type with Variables
// ============================================================

type AppBindings = { Bindings: WorkerEnv; Variables: AuthVariables };

// ============================================================
// Initialize App
// ============================================================

const app = new Hono<AppBindings>();

// Global middleware
app.use('*', errorHandler());
app.use('*', corsMiddleware());

// ============================================================
// Health Check
// ============================================================

app.get('/health', (c) => {
  return c.json({
    success: true,
    status: 'ok',
    timestamp: new Date().toISOString(),
    version: '0.1.0',
    environment: c.env.ENVIRONMENT ?? 'development',
  });
});

// ============================================================
// Worker Initialization (runs once on startup)
// ============================================================

let initialized = false;
let cacheInstance: CacheMiddleware;

function initialize(env: WorkerEnv) {
  if (initialized) return;
  initialized = true;

  // Create cache middleware
  cacheInstance = createCacheMiddleware(env);

  // Register first-party connectors
  registerFirstPartyConnectors();

  console.log('[Backend] Initialized. Connectors:', registry.getActiveConnectorIds().length);
}

// ============================================================
// API Routes (/api/*)
// ============================================================

const api = new Hono<AppBindings>();

// Auth middleware for API routes
api.use('*', authMiddleware());

// --- Auth Routes (no auth required) ---
const authRoutes = createAuthRoutes();
api.route('/', authRoutes);

// --- Protected CRUD Routes (auth required) ---
const crudRoutes = new Hono<AppBindings>();
crudRoutes.use('*', requireAuth());

// Create all CRUD routes eagerly
createCrudRoutes(crudRoutes, () => cacheInstance);

// Mount CRUD routes
api.route('/', crudRoutes);

// --- Wishlist Connector Routes ---
const wishlistRoutes = createWishlistRoutes();
api.route('/', wishlistRoutes);

// --- Reviews & Ratings Connector Routes ---
const reviewRoutes = createReviewRoutes();
api.route('/', reviewRoutes);

// --- Integration Routes ---
const integrationRoutesProtected = new Hono<AppBindings>();
integrationRoutesProtected.use('*', requireAuth());

const integrations = createIntegrationRoutes();
integrationRoutesProtected.route('/', integrations);

api.route('/', integrationRoutesProtected);

// Public integration data (no auth needed — used in head/body meta tags)
api.get('/integrations/seo/public', async (c) => {
  const db = c.env.DB;
  const rows = await db
    .prepare("SELECT key, value FROM settings WHERE group = 'seo'")
    .all<{ key: string; value: string }>();

  const result: Record<string, string> = {};
  for (const row of rows.results ?? []) {
    result[row.key] = row.value;
  }
  return c.json({ success: true, data: result });
});

// --- Connector Manager Routes ---
api.get('/connectors', async (c) => {
  const serialized = registry.serialize();
  return c.json({ success: true, data: serialized });
});

api.post('/connectors/:id/activate', requireAuth(), async (c) => {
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

api.post('/connectors/:id/deactivate', requireAuth(), async (c) => {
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

// --- Cache Control Endpoints ---
api.post('/cache/clear', requireAuth(), async (c) => {
  await cacheInstance.clearAll();
  return c.json({ success: true, data: { message: 'Cache cleared' } });
});

api.post('/cache/invalidate', requireAuth(), async (c) => {
  const body = await c.req.json<{ tag: string }>();
  if (!body.tag) {
    return c.json(
      { success: false, error: { code: 'VALIDATION_ERROR', message: 'tag is required' } },
      400,
    );
  }
  await cacheInstance.invalidateCache(body.tag);
  return c.json({ success: true, data: { message: `Cache invalidated for tag: ${body.tag}` } });
});

// Mount all API routes under /api
app.route('/api', api);

// ============================================================
// Worker Entry Point
// ============================================================

export default {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    initialize(env);
    return app.fetch(request, env, ctx);
  },
} satisfies ExportedHandler<WorkerEnv>;

// Export types for Hono RPC consumption by frontend workers
export type AppType = typeof api;