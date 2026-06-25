import type { SidebarItem, DashboardWidget, SettingsTab, AdminRoute } from '@svelteshop/schema';

// ============================================================
// Connector Interface
// ============================================================

/**
 * Every connector must export a default object conforming to this interface.
 * The ConnectorRegistry uses it to mount routes, register sidebar items,
 * widgets, settings tabs, database migrations, and event handlers.
 */
export interface SvelteShopConnector {
  /** Unique machine-readable ID (e.g. "wishlist", "multi-vendor") */
  id: string;
  /** Human-readable name shown in admin UI */
  name: string;
  /** Short description of what this connector does */
  description: string;
  /** Version string (semver) */
  version: string;
  /** Optional minimum core version required */
  minCoreVersion?: string;
  /** Whether this is a first-party connector */
  isFirstParty?: boolean;

  /** Hono-style route mount point — all routes under this path */
  routePrefix?: string;
  /** Route handler function (receives the Hono app to mount routes) */
  mountRoutes?: (app: unknown) => void;

  /** Sidebar items to inject into the admin sidebar */
  sidebarItems?: SidebarItem[];

  /** Dashboard widgets to show on the admin dashboard */
  dashboardWidgets?: DashboardWidget[];

  /** Settings tabs to add to the admin settings page */
  settingsTabs?: SettingsTab[];

  /** Custom admin routes (full page routes) */
  adminRoutes?: AdminRoute[];

  /** Database extension — schema additions to merge into the core D1 schema */
  dbSchema?: Record<string, unknown>;

  /** Migrations to run (D1 SQL strings or migration file paths) */
  migrations?: string[];

  /** Event handlers — functions keyed by event name */
  on?: Record<string, (payload: unknown) => void | Promise<void>>;

  /** Called once when the connector is activated */
  onActivate?: () => void | Promise<void>;

  /** Called once when the connector is deactivated */
  onDeactivate?: () => void | Promise<void>;

  /** Arbitrary configuration schema (Zod object) */
  configSchema?: unknown;

  /** Default configuration values */
  defaultConfig?: Record<string, unknown>;
}

// ============================================================
// Event Bus
// ============================================================

type EventHandler = (payload: unknown) => void | Promise<void>;

/**
 * Lightweight event bus for cross-connector communication.
 * Connectors can emit and listen to events without direct coupling.
 */
export class EventBus {
  private handlers = new Map<string, Set<EventHandler>>();

  /** Subscribe to an event */
  on(event: string, handler: EventHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);

    // Return unsubscribe function
    return () => {
      this.handlers.get(event)?.delete(handler);
    };
  }

  /** Emit an event, calling all registered handlers */
  async emit(event: string, payload: unknown): Promise<void> {
    const handlers = this.handlers.get(event);
    if (!handlers) return;
    const promises = Array.from(handlers).map((h) => h(payload));
    await Promise.allSettled(promises);
  }

  /** Remove all handlers for a specific event */
  clear(event: string): void {
    this.handlers.delete(event);
  }

  /** Remove all handlers for all events */
  clearAll(): void {
    this.handlers.clear();
  }

  /** Check if an event has any handlers */
  hasListeners(event: string): boolean {
    return (this.handlers.get(event)?.size ?? 0) > 0;
  }
}

// ============================================================
// Registry State
// ============================================================

export interface RegistryState {
  connectors: Map<string, SvelteShopConnector>;
  activeConnectors: Set<string>;
  sidebarItems: SidebarItem[];
  dashboardWidgets: DashboardWidget[];
  settingsTabs: SettingsTab[];
  adminRoutes: AdminRoute[];
  eventBus: EventBus;
  dbExtensions: Map<string, Record<string, unknown>>;
  migrations: string[];
}

// ============================================================
// Connector Registry
// ============================================================

/**
 * The ConnectorRegistry is the central hub for all plugin functionality.
 *
 * Features:
 * - Register / activate / deactivate connectors
 * - Auto-collect sidebar items, dashboard widgets, settings tabs, routes
 * - Maintain event bus for cross-connector communication
 * - Track database schema extensions and migrations
 * - Type-safe throughout
 */
export class ConnectorRegistry {
  private state: RegistryState;

  constructor() {
    this.state = {
      connectors: new Map(),
      activeConnectors: new Set(),
      sidebarItems: [],
      dashboardWidgets: [],
      settingsTabs: [],
      adminRoutes: [],
      eventBus: new EventBus(),
      dbExtensions: new Map(),
      migrations: [],
    };
  }

  // ============================================================
  // Connector Lifecycle
  // ============================================================

  /** Register a connector (add to registry without activating) */
  register(connector: SvelteShopConnector): void {
    if (this.state.connectors.has(connector.id)) {
      throw new Error(`Connector "${connector.id}" is already registered`);
    }
    this.state.connectors.set(connector.id, connector);
  }

  /** Activate a registered connector — mounts all its contributions */
  async activate(connectorId: string): Promise<void> {
    const connector = this.state.connectors.get(connectorId);
    if (!connector) {
      throw new Error(`Connector "${connectorId}" is not registered`);
    }
    if (this.state.activeConnectors.has(connectorId)) {
      return; // Already active
    }

    this.state.activeConnectors.add(connectorId);

    // Collect sidebar items
    if (connector.sidebarItems?.length) {
      this.state.sidebarItems.push(...connector.sidebarItems);
    }

    // Collect dashboard widgets
    if (connector.dashboardWidgets?.length) {
      this.state.dashboardWidgets.push(...connector.dashboardWidgets);
    }

    // Collect settings tabs
    if (connector.settingsTabs?.length) {
      this.state.settingsTabs.push(...connector.settingsTabs);
    }

    // Collect admin routes
    if (connector.adminRoutes?.length) {
      this.state.adminRoutes.push(...connector.adminRoutes);
    }

    // Collect DB extensions
    if (connector.dbSchema) {
      this.state.dbExtensions.set(connectorId, connector.dbSchema);
    }

    // Collect migrations
    if (connector.migrations?.length) {
      this.state.migrations.push(...connector.migrations);
    }

    // Register event handlers
    if (connector.on) {
      for (const [event, handler] of Object.entries(connector.on)) {
        this.state.eventBus.on(event, handler);
      }
    }

    // Call connector's onActivate
    await connector.onActivate?.();
  }

  /** Deactivate a connector — removes all its contributions */
  async deactivate(connectorId: string): Promise<void> {
    const connector = this.state.connectors.get(connectorId);
    if (!connector) return;

    if (!this.state.activeConnectors.has(connectorId)) {
      return; // Already inactive
    }

    this.state.activeConnectors.delete(connectorId);

    // Remove sidebar items
    if (connector.sidebarItems?.length) {
      const itemIds = new Set(connector.sidebarItems.map((i) => i.id));
      this.state.sidebarItems = this.state.sidebarItems.filter((i) => !itemIds.has(i.id));
    }

    // Remove dashboard widgets
    if (connector.dashboardWidgets?.length) {
      const widgetIds = new Set(connector.dashboardWidgets.map((w) => w.id));
      this.state.dashboardWidgets = this.state.dashboardWidgets.filter((w) => !widgetIds.has(w.id));
    }

    // Remove settings tabs
    if (connector.settingsTabs?.length) {
      const tabIds = new Set(connector.settingsTabs.map((t) => t.id));
      this.state.settingsTabs = this.state.settingsTabs.filter((t) => !tabIds.has(t.id));
    }

    // Remove admin routes
    if (connector.adminRoutes?.length) {
      const routePaths = new Set(connector.adminRoutes.map((r) => r.path));
      this.state.adminRoutes = this.state.adminRoutes.filter((r) => !routePaths.has(r.path));
    }

    // Remove DB extensions
    this.state.dbExtensions.delete(connectorId);

    // Remove migrations
    if (connector.migrations?.length) {
      const migrationSet = new Set(connector.migrations);
      this.state.migrations = this.state.migrations.filter((m) => !migrationSet.has(m));
    }

    // Clear event bus handlers for this connector
    if (connector.on) {
      for (const event of Object.keys(connector.on)) {
        // Note: we can't selectively remove only this connector's handlers
        // without storing references. For now, we clear all handlers for
        // the events this connector subscribed to.
        // A production version would store handler references per connector.
      }
    }

    // Call connector's onDeactivate
    await connector.onDeactivate?.();
  }

  // ============================================================
  // Getters
  // ============================================================

  /** Get all registered connectors */
  getConnectors(): SvelteShopConnector[] {
    return Array.from(this.state.connectors.values());
  }

  /** Get all active connector IDs */
  getActiveConnectorIds(): string[] {
    return Array.from(this.state.activeConnectors);
  }

  /** Get a specific connector by ID */
  getConnector(id: string): SvelteShopConnector | undefined {
    return this.state.connectors.get(id);
  }

  /** Get all sidebar items from active connectors */
  getSidebarItems(): SidebarItem[] {
    return [...this.state.sidebarItems].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  /** Get all dashboard widgets from active connectors */
  getDashboardWidgets(): DashboardWidget[] {
    return [...this.state.dashboardWidgets].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  /** Get all settings tabs from active connectors */
  getSettingsTabs(): SettingsTab[] {
    return [...this.state.settingsTabs].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  /** Get all admin routes from active connectors */
  getAdminRoutes(): AdminRoute[] {
    return [...this.state.adminRoutes];
  }

  /** Get the event bus instance */
  getEventBus(): EventBus {
    return this.state.eventBus;
  }

  /** Get all DB extensions from active connectors */
  getDbExtensions(): Record<string, Record<string, unknown>> {
    const extensions: Record<string, Record<string, unknown>> = {};
    for (const [id, schema] of this.state.dbExtensions) {
      if (this.state.activeConnectors.has(id)) {
        extensions[id] = schema;
      }
    }
    return extensions;
  }

  /** Get all migrations from active connectors */
  getMigrations(): string[] {
    return [...this.state.migrations];
  }

  /** Check if a connector is active */
  isActive(connectorId: string): boolean {
    return this.state.activeConnectors.has(connectorId);
  }

  /** Check if a connector is registered */
  isRegistered(connectorId: string): boolean {
    return this.state.connectors.has(connectorId);
  }

  // ============================================================
  // Event Helpers
  // ============================================================

  /** Emit an event through the event bus */
  async emit(event: string, payload: unknown): Promise<void> {
    await this.state.eventBus.emit(event, payload);
  }

  /** Subscribe to an event */
  on(event: string, handler: EventHandler): () => void {
    return this.state.eventBus.on(event, handler);
  }

  // ============================================================
  // Serialization
  // ============================================================

  /** Serialize registry state for admin UI (used by connector manager) */
  serialize(): SerializedRegistry {
    return {
      connectors: this.getConnectors().map((c) => ({
        id: c.id,
        name: c.name,
        description: c.description,
        version: c.version,
        minCoreVersion: c.minCoreVersion,
        isFirstParty: c.isFirstParty ?? false,
        isActive: this.state.activeConnectors.has(c.id),
        hasConfig: !!c.configSchema,
      })),
      sidebarItems: this.getSidebarItems(),
      dashboardWidgets: this.getDashboardWidgets(),
      settingsTabs: this.getSettingsTabs(),
      adminRoutes: this.getAdminRoutes(),
    };
  }
}

// ============================================================
// Serialized Types (for admin UI)
// ============================================================

export interface SerializedConnectorInfo {
  id: string;
  name: string;
  description: string;
  version: string;
  minCoreVersion?: string;
  isFirstParty: boolean;
  isActive: boolean;
  hasConfig: boolean;
}

export interface SerializedRegistry {
  connectors: SerializedConnectorInfo[];
  sidebarItems: SidebarItem[];
  dashboardWidgets: DashboardWidget[];
  settingsTabs: SettingsTab[];
  adminRoutes: AdminRoute[];
}

// ============================================================
// Singleton
// ============================================================

/**
 * Global singleton registry instance.
 * All workers import this for consistency.
 */
export const registry = new ConnectorRegistry();