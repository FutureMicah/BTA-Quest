import type { Ref } from "react";
import { View } from "react-native";
import { TextInput, type TextInputInstance, type TextInputProps } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { radius } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { useQuestVisual } from "@/lib/quest/visual";

interface InputProps extends TextInputProps {
  className?: string;
  ref?: Ref<TextInputInstance>;
}

/**
 * A field is a curved well, not a box: the pill-shaped track every capsule in the app uses, with shadow along its top
 * inner edge so it reads as recessed. The text keeps its own colour, so legibility does not depend on the decoration.
 */
export function Input({ className, ref, ...props }: InputProps) {
  const v = useQuestVisual();

  return (
    <View className="overflow-hidden rounded-pill" style={{ borderRadius: radius.pill }}>
      <LinearGradient
        pointerEvents="none"
        colors={[v.well.top, "rgba(0,0,0,0)"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={{ position: "absolute", top: 0, left: 0, right: 0, height: 14 }}
      />
      <TextInput
        ref={ref}
        className={cn(
          "min-h-[48px] bg-input px-5 py-3 text-base text-foreground placeholder:text-muted-foreground",
          className,
        )}
        style={{ borderRadius: radius.pill }}
        {...props}
      />
    </View>
  );
}
