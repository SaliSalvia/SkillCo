import { router } from "expo-router";
import { SymbolView, type AndroidSymbol, type SFSymbol } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, Text as RNText, View, type ColorValue, type TextProps, type ViewProps } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { fa } from "@/lib/app/fa";
import { RANKS, type RankIndex } from "@/lib/app/levels";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Persian text in the app's face. Weight comes from the family: font-fam, font-fas, font-fab, font-fax. */
export function T({ className, style, ...props }: TextProps) {
  return <RNText className={cn("font-fa text-[15px] text-foreground", className)} style={[{ writingDirection: "rtl" }, style]} {...props} />;
}

export function Icon({ name, android, size = 22, color }: { name: string; android?: string; size?: number; color?: ColorValue }) {
  const colors = useThemeColors();
  return <SymbolView {...symbolProps(name as SFSymbol, android ? { android: android as AndroidSymbol } : {})} size={size} tintColor={color ?? colors.foreground} />;
}

/** Every screen's root: the ground, laid out right to left. */
export function Screen({ className, style, ...props }: ViewProps) {
  return <View className={cn("flex-1 bg-background", className)} style={[{ direction: "rtl" }, style]} {...props} />;
}

/** The bar of a pushed screen: back on the leading side, the title, and one optional action. */
export function TopBar({ title, action, onBack }: { title?: string; action?: ReactNode; onBack?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-row items-center gap-stack px-stack pb-stack" style={{ paddingTop: insets.top + 4 }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="بازگشت"
        onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace("/")))}
        className="min-h-[44px] min-w-[44px] items-center justify-center rounded-full active:bg-secondary"
      >
        <Icon name="arrow.right" size={24} />
      </Pressable>
      <T className="flex-1 font-fab text-[17px]">{title ?? ""}</T>
      {action}
    </View>
  );
}

const HUES = ["#5b8def", "#c9762f", "#2f9e8f", "#b3589a", "#7a6ad8", "#4f9a4a"];
const hue = (seed: string) => HUES[[...seed].reduce((a, ch) => a + ch.charCodeAt(0), 0) % HUES.length];

export function Avatar({ name, size = 48, online }: { name: string; size?: number; online?: boolean }) {
  const parts = name.trim().split(/\s+/);
  const initials = (parts[0]?.[0] ?? "") + (parts.length > 1 ? "‌" + (parts[parts.length - 1][0] ?? "") : "");
  const dot = Math.max(10, Math.round(size * 0.24));
  return (
    <View style={{ width: size, height: size }}>
      <View className="items-center justify-center" style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: hue(name) }}>
        <RNText className="font-fab text-white" style={{ fontSize: size * 0.36 }}>
          {initials}
        </RNText>
      </View>
      {online ? (
        <View
          accessibilityLabel="آنلاین"
          className="absolute border-background bg-live"
          style={{ width: dot, height: dot, borderRadius: dot / 2, borderWidth: 2, bottom: 0, left: 0 }}
        />
      ) : null}
    </View>
  );
}

/** The app's mark for a level: five rising steps, filled up to the rank. */
export function RankLadder({ rank, size = 16, color, dim }: { rank: RankIndex; size?: number; color?: string; dim?: string }) {
  const colors = useThemeColors();
  const w = Math.max(3, Math.round(size / 4.5));
  return (
    <View accessibilityLabel={`سطح ${RANKS[rank]}`} className="flex-row items-end" style={{ gap: Math.max(2, w * 0.6), height: size, direction: "ltr" }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <View key={i} style={{ width: w, height: size * (0.36 + i * 0.16), borderRadius: w / 2, backgroundColor: i <= rank ? (color ?? colors.gold) : (dim ?? colors.border) }} />
      ))}
    </View>
  );
}

export function RankTag({ rank }: { rank: RankIndex }) {
  return (
    <View className="flex-row items-center gap-stack">
      <RankLadder rank={rank} size={14} />
      <T className="font-fam text-[13px] text-muted-foreground">{RANKS[rank]}</T>
    </View>
  );
}

export function Chip({ label, selected, onPress, icon, android }: { label: string; selected?: boolean; onPress: () => void; icon?: string; android?: string }) {
  const colors = useThemeColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      className={cn("min-h-[44px] flex-row items-center gap-stack rounded-full px-4 active:opacity-80", selected ? "bg-primary" : "bg-secondary")}
    >
      {icon ? <Icon name={icon} android={android} size={18} color={selected ? colors.primaryForeground : colors.mutedForeground} /> : null}
      <T className={cn("font-fam text-[15px]", selected ? "text-primary-foreground" : "text-foreground")}>{label}</T>
    </Pressable>
  );
}

export function Btn({ label, onPress, kind = "primary", icon, android, disabled, className }: { label: string; onPress: () => void; kind?: "primary" | "tinted" | "quiet" | "danger"; icon?: string; android?: string; disabled?: boolean; className?: string }) {
  const colors = useThemeColors();
  const fill = { primary: "bg-primary active:opacity-90", tinted: "bg-primary/15 active:bg-primary/20", quiet: "bg-secondary active:opacity-80", danger: "bg-destructive/15 active:bg-destructive/20" }[kind];
  const text = { primary: "text-primary-foreground", tinted: "text-primary", quiet: "text-foreground", danger: "text-destructive" }[kind];
  const tint = { primary: colors.primaryForeground, tinted: colors.primary, quiet: colors.foreground, danger: colors.destructive }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      className={cn("min-h-[52px] flex-row items-center justify-center gap-stack rounded-control px-margin", fill, disabled && "opacity-40", className)}
    >
      {icon ? <Icon name={icon} android={android} size={20} color={tint} /> : null}
      <T className={cn("font-fab text-[16px]", text)}>{label}</T>
    </Pressable>
  );
}

export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <View className="mb-item flex-row items-center justify-between px-margin">
      <T className="font-fab text-[17px]">{title}</T>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={12} className="min-h-[32px] justify-center active:opacity-60">
          <T className="font-fam text-[13px] text-primary">{action}</T>
        </Pressable>
      ) : null}
    </View>
  );
}

/** A list row: a leading thing, a title with one optional quiet line, and a trailing value. */
export function Row({ leading, title, detail, trailing, onPress, last }: { leading?: ReactNode; title: string; detail?: string; trailing?: ReactNode; onPress?: () => void; last?: boolean }) {
  const body = (
    <View className="min-h-[64px] flex-row items-center gap-item px-margin">
      {leading}
      <View className={cn("min-h-[64px] flex-1 flex-row items-center gap-item border-border py-stack", !last && "border-b-hairline")}>
        <View className="flex-1">
          <T className="font-fas text-[15px]">{title}</T>
          {detail ? <T className="mt-inline text-[13px] text-muted-foreground">{detail}</T> : null}
        </View>
        {trailing}
      </View>
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="active:bg-secondary">
      {body}
    </Pressable>
  );
}

export function Stars({ value }: { value: number }) {
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center gap-inline">
      <Icon name="star.fill" size={14} color={colors.gold} />
      <T className="font-fam text-[13px]" style={{ fontVariant: ["tabular-nums"] }}>
        {fa(value.toFixed(1))}
      </T>
    </View>
  );
}

/** A thin bar of progress in the gold of what is earned. */
export function Bar({ share, color }: { share: number; color?: string }) {
  const colors = useThemeColors();
  const pct = Math.round(Math.max(0, Math.min(1, share)) * 100);
  return (
    <View accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: pct }} className="h-[6px] overflow-hidden rounded-full bg-secondary" style={{ direction: "rtl" }}>
      <View className="h-[6px] rounded-full" style={{ width: `${pct}%`, backgroundColor: color ?? colors.gold }} />
    </View>
  );
}

export function Segments<V extends string>({ options, value, onChange }: { options: { label: string; value: V }[]; value: V; onChange: (v: V) => void }) {
  return (
    <View accessibilityRole="tablist" className="flex-row rounded-control bg-secondary p-inline">
      {options.map((o) => {
        const selected = o.value === value;
        return (
          <Pressable key={o.value} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => onChange(o.value)} className="min-h-[44px] flex-1 justify-center">
            <View className={cn("min-h-[36px] items-center justify-center rounded-[10px] px-stack", selected && "bg-card")}>
              <T className={cn("text-[14px]", selected ? "font-fab text-foreground" : "font-fam text-muted-foreground")}>{o.label}</T>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

/** The action pinned under a pushed screen's scroll, on the ground and above the system bar. */
export function Dock({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-row gap-item bg-background px-margin pt-item" style={{ paddingBottom: insets.bottom + 12 }}>
      {children}
    </View>
  );
}
