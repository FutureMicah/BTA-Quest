import { LinearGradient } from "expo-linear-gradient";

import { rimBands, useQuestVisual } from "@/lib/quest/visual";

/**
 * The layered lighting every curved surface in the campaign draws: a warm rim across the top, a fade down the left
 * edge, a shadow along the bottom where the shape turns away, and one soft bounce underneath.
 *
 * It is only light. It never takes a press, and it is drawn behind content, so a card, a button, a pill, the tab bar
 * and a sheet all get the same kind of edge without each one inventing its own.
 */
export function EdgeLight({
  radius,
  tone = "violet",
  strength = "card",
  bounce = true,
}: {
  radius: number;
  tone?: "violet" | "gold";
  strength?: "card" | "control" | "hero";
  bounce?: boolean;
}) {
  const v = useQuestVisual();
  const rim = tone === "gold" ? v.rimGold : v.rim;
  const bands = rimBands(rim, radius, strength);

  return (
    <>
      <LinearGradient pointerEvents="none" {...bands.top} />
      <LinearGradient pointerEvents="none" {...bands.left} />
      <LinearGradient pointerEvents="none" {...bands.bottom} />
      {bounce ? <LinearGradient pointerEvents="none" {...bands.bounce} /> : null}
    </>
  );
}
