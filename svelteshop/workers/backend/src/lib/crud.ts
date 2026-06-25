import type { Context } from 'hono';
import type { WorkerEnv, ApiResponse, PaginatedResult, EntityCacheKey } from '@svelteshop/schema';
import type { CacheMiddleware } from '../middleware/cache';

/**
 * Generic CRUD helper for creating consistent REST endpoints.
 * Every entity gets: GET /list, GET /:id, POST /, PUT /:id, DELETE /:id
 */

export interface CrudConfig<T extends Record<string, unknown>> {
  tableName: string;
  entityName: string;
  cacheKey: EntityCacheKey;
  cache: CacheMiddleware;
  db: D1Database;
  allowedFields: (keyof T)[];
  searchFields?: (keyof T)[];
  defaultSort?: string;
  defaultSortOrder?: 'asc' | 'desc';
}

export class CrudService<T extends Record<string, unknown>> {
  private config: CrudConfig<T>;

  constructor(config: CrudConfig<T>) {
    this.config = config;
  }

  /**
   * List entities with optional search, pagination, and sorting.
   */
  async list(c: Context<{ Bindings: WorkerEnv }>): Promise<ApiResponse<PaginatedResult<T>>> {
    const { tableName, cache, cacheKey, db, searchFields, defaultSort, defaultSortOrder } =
      this.config;

    const query = c.req.query('q');
    const page = Math.max(1, parseInt(c.req.query('page') ?? '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(c.req.query('limit') ?? '20', 10)));
    const sortBy = c.req.query('sortBy') ?? defaultSort ?? 'created_at';
    const sortOrder = (c.req.query('sortOrder') ?? defaultSortOrder ?? 'desc') as 'asc' | 'desc';
    const offset = (page - 1) * limit;

    const cacheKeyStr = `${cacheKey}:list:${query ?? ''}:${page}:${limit}:${sortBy}:${sortOrder}`;

    return cache.queryWithCache<T[]>(
      cacheKeyStr,
      async () => {
        let sql = `SELECT * FROM ${tableName}`;
        const params: unknown[] = [];

        if (query && searchFields && searchFields.length > 0) {
          const conditions = searchFields.map((f) => `${String(f)} LIKE ?`);
          sql += ` WHERE ${conditions.join(' OR ')}`;
          params.push(...searchFields.map(() => `%${query}%`));
        }

        // Validate sort column to prevent SQL injection
        const allowedSort = sortBy.replace(/[^a-zA-Z0-9_]/g, '');
        sql += ` ORDER BY ${allowedSort} ${sortOrder === 'asc' ? 'ASC' : 'DESC'}`;
        sql += ` LIMIT ? OFFSET ?`;
        params.push(limit, offset);

        const result = await db.prepare(sql).bind(...params).all<T>();
        return result.results ?? [];
      },
      cacheKey,
      { tags: [cacheKey] },
    ).then(async (data) => {
      // Get total count for pagination
      let countSql = `SELECT COUNT(*) as total FROM ${tableName}`;
      const countParams: unknown[] = [];

      if (query && searchFields && searchFields.length > 0) {
        const conditions = searchFields.map((f) => `${String(f)} LIKE ?`);
        countSql += ` WHERE ${conditions.join(' OR ')}`;
        countParams.push(...searchFields.map(() => `%${query}%`));
      }

      const countResult = await db.prepare(countSql).bind(...countParams).first<{ total: number }>();
      const total = countResult?.total ?? 0;
      const totalPages = Math.ceil(total / limit);

      return {
        success: true,
        data: {
          data,
          total,
          page,
          limit,
          totalPages,
          hasNext: page < totalPages,
          hasPrev: page > 1,
        },
      };
    });
  }

  /**
   * Get a single entity by ID.
   */
  async getById(c: Context<{ Bindings: WorkerEnv }>): Promise<ApiResponse<T>> {
    const { tableName, cache, cacheKey, db } = this.config;
    const id = c.req.param('id');

    const result = await cache.queryOneWithCache<T>(
      `${cacheKey}:${id}`,
      async () => {
        const r = await db.prepare(`SELECT * FROM ${tableName} WHERE id = ?`).bind(id).first<T>();
        return r;
      },
      cacheKey,
    );

    if (!result) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `${tableName} with id ${id} not found` },
      };
    }

    return { success: true, data: result };
  }

  /**
   * Create a new entity.
   */
  async create(c: Context<{ Bindings: WorkerEnv }>): Promise<ApiResponse<T>> {
    const { tableName, cache, db, allowedFields } = this.config;
    const body = await c.req.json<Record<string, unknown>>();

    // Filter to allowed fields only
    const fields = Object.keys(body).filter((k) => allowedFields.includes(k as keyof T));
    const values = fields.map((k) => body[k]);

    if (fields.length === 0) {
      return {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'No valid fields provided' },
      };
    }

    const placeholders = fields.map(() => '?').join(', ');
    const columns = fields.join(', ');

    const result = await db
      .prepare(`INSERT INTO ${tableName} (${columns}) VALUES (${placeholders}) RETURNING *`)
      .bind(...values)
      .first<T>();

    // Invalidate list cache
    await cache.invalidateCache(tableName);

    return { success: true, data: result };
  }

  /**
   * Update an existing entity.
   */
  async update(c: Context<{ Bindings: WorkerEnv }>): Promise<ApiResponse<T>> {
    const { tableName, cache, db, allowedFields } = this.config;
    const id = c.req.param('id');
    const body = await c.req.json<Record<string, unknown>>();

    // Filter to allowed fields only
    const fields = Object.keys(body).filter((k) => allowedFields.includes(k as keyof T));

    if (fields.length === 0) {
      return {
        success: false,
        error: { code: 'VALIDATION_ERROR', message: 'No valid fields provided' },
      };
    }

    const setClause = fields.map((k) => `${k} = ?`).join(', ');
    const values = fields.map((k) => body[k]);

    const result = await db
      .prepare(`UPDATE ${tableName} SET ${setClause}, updated_at = current_timestamp WHERE id = ? RETURNING *`)
      .bind(...values, id)
      .first<T>();

    if (!result) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `${tableName} with id ${id} not found` },
      };
    }

    // Invalidate caches
    await cache.deleteCached(`${tableName}:${id}`);
    await cache.invalidateCache(tableName);

    return { success: true, data: result };
  }

  /**
   * Delete an entity.
   */
  async delete(c: Context<{ Bindings: WorkerEnv }>): Promise<ApiResponse<null>> {
    const { tableName, cache, db } = this.config;
    const id = c.req.param('id');

    const result = await db
      .prepare(`DELETE FROM ${tableName} WHERE id = ? RETURNING id`)
      .bind(id)
      .first<{ id: string }>();

    if (!result) {
      return {
        success: false,
        error: { code: 'NOT_FOUND', message: `${tableName} with id ${id} not found` },
      };
    }

    // Invalidate caches
    await cache.deleteCached(`${tableName}:${id}`);
    await cache.invalidateCache(tableName);

    return { success: true, data: null };
  }
}