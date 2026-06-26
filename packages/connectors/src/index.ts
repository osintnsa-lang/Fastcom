// Re-export all connectors
export { default as wishlist } from '../wishlist/index';

// Import registry and register all first-party connectors
import { registry } from '@svelteshop/connector-registry';
import wishlist from '../wishlist/index';

/**
 * Register all first-party connectors.
 * Called during worker initialization.
 */
export function registerFirstPartyConnectors(): void {
  registry.register(wishlist);
}