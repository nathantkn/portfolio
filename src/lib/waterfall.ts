/**
 * The projects bento cascade: by default rows hold 1, then 2, 2, 3, 4 cards, and
 * every further row holds 4 (filters can supply their own shape). Column span is `12 / cardsInRow`; the row index also
 * selects a size tier (heights / title sizes / tag counts live in CSS).
 *
 * Shared by the build-time render and the client-side filter re-flow so both
 * produce byte-identical geometry.
 */

export const PATTERN: readonly number[] = [1, 2, 2, 3, 4];

/**
 * Per-filter row shapes. Filters not listed here fall back to `PATTERN`.
 * The last entry repeats for any rows beyond the pattern.
 */
export const FILTER_PATTERNS: Record<string, readonly number[]> = {
  all: [2, 3, 3, 4],
  work: [2, 3],
};

export function patternFor(filter: string): readonly number[] {
  return FILTER_PATTERNS[filter] ?? PATTERN;
}

export interface Slot {
  tier: number;
  span: number;
}

export function waterfall(count: number, pattern: readonly number[] = PATTERN): Slot[] {
  // Rows beyond the pattern reuse its last entry (and tier).
  const maxTier = pattern.length - 1;
  const slots: Slot[] = [];
  let i = 0;
  let row = 0;

  while (i < count) {
    const perRow = pattern[Math.min(row, maxTier)];
    const take = Math.min(perRow, count - i);
    const span = Math.round(12 / take);
    const tier = Math.min(row, maxTier);

    for (let k = 0; k < take; k++) slots.push({ tier, span });

    i += take;
    row++;
  }

  return slots;
}

/** Every distinct tag, in first-seen order. */
export function uniqueTags(projects: { tags: string[] }[]): string[] {
  const seen: string[] = [];
  for (const p of projects) {
    for (const t of p.tags) if (!seen.includes(t)) seen.push(t);
  }
  return seen;
}
