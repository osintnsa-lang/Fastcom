// Re-export all connectors
export { default as wishlist } from '../wishlist/index';
export { default as reviews } from '../reviews/index';

// Import registry and register all first-party connectors
import { registry } from '@svelteshop/connector-registry';
import wishlist from '../wishlist/index';
import reviews from '../reviews/index';

/**
 * Register all first-party connectors.
 * Called during worker initialization.
 */
export function registerFirstPartyConnectors(): void {
  registry.register(wishlist);
  registry.register(reviews);
}