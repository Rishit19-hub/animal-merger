// Single source of truth for the Apple reward economy.
//
// Reward rule (per spec): every full 30 minutes studied earns 10 Apples.
//   30 min  -> 10 apples
//   60 min  -> 20 apples
//   90 min  -> 30 apples
//   120 min -> 40 apples
//
// Used on both the client (for preview/optimistic display) and the server
// (as the authoritative grant on completion) so the values can never drift.

export const APPLES_PER_30_MIN = 10;

export function applesForMinutes(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0;
  return Math.floor(minutes / 30) * APPLES_PER_30_MIN;
}

// Costs for the feed/interact actions. Centralised here so the future
// Item Shop can extend the economy without touching component code.
export const INTERACTION_COSTS = {
  feed: 5, // Feed an Apple
  treat: 10, // Give a special treat
  play: 3, // Play with the cat
} as const;

export type InteractionType = keyof typeof INTERACTION_COSTS;
