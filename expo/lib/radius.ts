// Corner radii every control, card and hero picks from; tailwind.config.ts maps them to rounded-control / -card / -hero.
//
// The campaign's whole look is curved: nothing in the app has a square corner. The scale goes
// control (buttons, inputs, icon plates) → inset (a well inside a card) → card → hero, and `pill` is the fully
// rounded end used by capsules, rails and progress segments.
export const radius = {
  control: 16,
  field: 18,
  inset: 20,
  card: 28,
  hero: 36,
  pill: 999,
} as const;

// A corner inside another, inset by `inset`, stays concentric with it.
export function innerRadius(outer: number, inset: number): number {
  return Math.max(0, outer - inset);
}
