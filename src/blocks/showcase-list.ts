import { registry } from "./definitions";

/**
 * What the showcase pages show. The six sample sites' sections (docs/demos.md) have a page of their own, /blocks/samples, so /blocks stays
 * light: with them on it, the browser tests that open it took twice as long and ran past their limits.
 */
export const showcaseDefinitions = registry.filter((def) => def.placement.demo === undefined);
export const sampleShowcaseDefinitions = registry.filter((def) => def.placement.demo !== undefined);
