import { Pressable, StyleSheet, View, type PressableProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { radius } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useQuestVisual } from "@/lib/quest/visual";

import { Text } from "./Text";

interface ButtonProps extends PressableProps {
  // Use tinted for secondary actions, not outline.
  variant?: "default" | "tinted" | "ghost";
  children: string;
}

// A capsule, not a rectangle: the action is the same curve at its own scale as the cards around it.
const baseStyles = "min-h-[48px] items-center justify-center overflow-hidden rounded-pill px-5 py-3";

const variantStyles = {
  default: "",
  tinted: "border-hairline border-primary/35",
  ghost: "active:bg-secondary",
};

const textVariantStyles = {
  default: "font-semibold text-white",
  tinted: "font-semibold text-primary",
  ghost: "font-semibold text-primary",
};

/**
 * The app's button: a capsule with the violet gradient under it, a light along the top edge and a shadow where it
 * curves away. The label stays white on the fill, which keeps it above 4.5:1 in both schemes; the tinted variant keeps
 * the card's contrast by sitting on a light violet wash instead of a fill.
 */
export function Button({ variant = "default", children, className, ...props }: ButtonProps) {
  const v = useQuestVisual();

  return (
    <Pressable
      accessibilityRole="button"
      className={cn(baseStyles, variantStyles[variant], className)}
      {...props}
    >
      {variant === "default" ? (
        <>
          {/* Filled: the action gradient, then a rim light across the top and a shadow at the bottom curve. */}
          <LinearGradient
            pointerEvents="none"
            colors={[...v.action]}
            start={{ x: 0.1, y: 0 }}
            end={{ x: 0.7, y: 1 }}
            style={[StyleSheet.absoluteFill]}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(255,255,255,0.42)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.4, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 20 }}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(8,2,20,0)", "rgba(8,2,20,0.34)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 16 }}
          />
          {/* An inner top glow, so the capsule reads as inflated rather than painted. */}
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 1,
              left: radius.pill / 2,
              right: radius.pill / 2,
              height: StyleSheet.hairlineWidth,
              backgroundColor: "rgba(255,255,255,0.5)",
            }}
          />
        </>
      ) : variant === "tinted" ? (
        <>
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(185,140,255,0.22)", "rgba(185,140,255,0.10)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0.4, y: 1 }}
            style={[StyleSheet.absoluteFill]}
          />
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(255,255,255,0.20)", "rgba(255,255,255,0)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 0, y: 1 }}
            style={{ position: "absolute", top: 0, left: 0, right: 0, height: 18 }}
          />
        </>
      ) : null}
      <Text className={textVariantStyles[variant]}>{children}</Text>
    </Pressable>
  );
}
