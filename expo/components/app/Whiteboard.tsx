import { useMemo, useRef, useState } from "react";
import { PanResponder, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import { useThemeColors } from "@/lib/theme";

import { Btn, T } from "./ui";

/** A board to draw on with a finger. Each finished stroke is handed back as an SVG path, so the board survives leaving the room. */
export function Whiteboard({ strokes, onChange }: { strokes: string[]; onChange: (strokes: string[]) => void }) {
  const colors = useThemeColors();
  const [current, setCurrent] = useState("");
  const draft = useRef("");
  const latest = useRef(strokes);
  latest.current = strokes;

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (e) => {
          draft.current = `M${e.nativeEvent.locationX.toFixed(1)} ${e.nativeEvent.locationY.toFixed(1)}`;
          setCurrent(draft.current);
        },
        onPanResponderMove: (e) => {
          draft.current += ` L${e.nativeEvent.locationX.toFixed(1)} ${e.nativeEvent.locationY.toFixed(1)}`;
          setCurrent(draft.current);
        },
        onPanResponderRelease: () => {
          if (draft.current.includes("L")) onChange([...latest.current, draft.current]);
          draft.current = "";
          setCurrent("");
        },
      }),
    [onChange],
  );

  return (
    <View>
      <View
        {...pan.panHandlers}
        accessibilityLabel="تختهٔ سفید، با انگشت بکش"
        className="h-[260px] overflow-hidden rounded-card bg-card"
        style={{ direction: "ltr" }}
      >
        <Svg width="100%" height="100%" pointerEvents="none">
          {strokes.map((d, i) => (
            <Path key={i} d={d} stroke={colors.foreground} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          ))}
          {current ? <Path d={current} stroke={colors.gold} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
        </Svg>
        {strokes.length === 0 && !current ? (
          <View pointerEvents="none" className="absolute inset-0 items-center justify-center">
            <T className="text-muted-foreground">با انگشت روی تخته بکش</T>
          </View>
        ) : null}
      </View>
      <View className="mt-item flex-row gap-item">
        <Btn label="برگرداندن" kind="quiet" icon="arrow.uturn.backward" className="flex-1" disabled={!strokes.length} onPress={() => onChange(strokes.slice(0, -1))} />
        <Btn label="پاک کردن" kind="quiet" icon="trash" className="flex-1" disabled={!strokes.length} onPress={() => onChange([])} />
      </View>
    </View>
  );
}
