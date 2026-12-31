import { ArrowLeft, type LucideIcon } from "lucide-react-native";
import type { ReactNode } from "react";
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View, type StyleProp, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Badge } from "./display.js";
import { IconButton } from "./controls.js";
import { border, size, space, themes, type SpaceKey } from "./core.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { PressableScale } from "./press.js";
import { Text } from "./text.js";
import { useNpTheme } from "./theme.js";

/* ---------------------------------------------------------------- Stack and Row */

export interface StackProps {
  /** A step on the spacing scale. TypeScript refuses any other number. */
  gap?: SpaceKey | undefined;
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function Stack({ gap = "4", children, style }: StackProps) {
  return <View style={[{ gap: space[gap] }, style]}>{children}</View>;
}

export interface RowProps extends StackProps {
  align?: "start" | "center" | "end" | "stretch" | undefined;
  justify?: "start" | "center" | "end" | "between" | undefined;
  wrap?: boolean | undefined;
}

const alignMap = { start: "flex-start", center: "center", end: "flex-end", stretch: "stretch" } as const;
const justifyMap = { start: "flex-start", center: "center", end: "flex-end", between: "space-between" } as const;

export function Row({ gap = "3", align = "center", justify = "start", wrap = false, children, style }: RowProps) {
  return <View style={[{ flexDirection: "row", gap: space[gap], alignItems: alignMap[align], justifyContent: justifyMap[justify], flexWrap: wrap ? "wrap" : "nowrap" }, style]}>{children}</View>;
}

/* ---------------------------------------------------------------- Pull to refresh and Screen */

export interface PullToRefreshOptions {
  refreshing: boolean;
  onRefresh: () => void;
}

/**
 * The pull-down refresh control in the brand green. Pass the result as refreshControl to any ScrollView or FlatList.
 * It returns a real RefreshControl element on purpose: React Native gives the scroll content to that element itself,
 * so a wrapper component that does not pass its children on would leave the screen blank.
 */
export function usePullToRefresh({ refreshing, onRefresh }: PullToRefreshOptions) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  return <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={c.action} colors={[c.action]} progressBackgroundColor={c.surface} />;
}

export interface ScreenProps {
  children: ReactNode;
  /** A ScreenHeader. It sits above the scrolling content. */
  header?: ReactNode;
  /** Something fixed at the bottom of the screen, such as a checkout button or the tab bar. */
  footer?: ReactNode;
  /** Scroll the content. Default yes. Pass false when the content is a FlatList of its own. */
  scroll?: boolean | undefined;
  /** Adds pull to refresh to the scrolling content. */
  onRefresh?: (() => void) | undefined;
  refreshing?: boolean | undefined;
  /** Side padding on a step of the scale. Default 4 (16 pt). */
  padding?: SpaceKey | undefined;
  /** Gap between children on a step of the scale. Default 4. */
  gap?: SpaceKey | undefined;
}

/** The frame of every phone screen: the page colour, the safe areas at the top and bottom, optional pull to refresh. */
export function Screen({ children, header, footer, scroll = true, onRefresh, refreshing = false, padding = "4", gap = "4" }: ScreenProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  const refreshControl = usePullToRefresh({ refreshing, onRefresh: onRefresh ?? (() => {}) });
  const content = { paddingHorizontal: space[padding], paddingVertical: space["4"], gap: space[gap] };
  return (
    // The safe areas sit on a plain frame, not on the KeyboardAvoidingView: on Android that view sets its own bottom
    // padding (zero while the keyboard is closed) and would wipe out the navigation bar's height, so the last lines of
    // a page ended up under the button bar. The keyboard never covers a field: on Android the screen shrinks above the
    // keyboard and the focused field scrolls into view; on iOS the scroll view adds the keyboard's height as inset and
    // scrolls to the field.
    <View style={{ flex: 1, backgroundColor: c.bg, paddingTop: header ? 0 : insets.top, paddingBottom: footer ? 0 : insets.bottom }}>
      <KeyboardAvoidingView behavior={Platform.OS === "android" ? "padding" : undefined} style={{ flex: 1 }}>
        {header}
        {scroll ? (
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={content}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            automaticallyAdjustKeyboardInsets
            refreshControl={onRefresh ? refreshControl : undefined}
          >
            {children}
          </ScrollView>
        ) : (
          <View style={[{ flex: 1 }, content]}>{children}</View>
        )}
        {footer}
      </KeyboardAvoidingView>
    </View>
  );
}

/* ---------------------------------------------------------------- ScreenHeader */

export interface ScreenHeaderProps {
  title: string;
  /** Shows a back arrow. */
  onBack?: (() => void) | undefined;
  backLabel?: string | undefined;
  /** Icon keys on the right. */
  actions?: ReactNode;
}

/** The bar at the top of a screen: back arrow, title, actions. It keeps clear of the notch. */
export function ScreenHeader({ title, onBack, backLabel = "Go back", actions }: ScreenHeaderProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top, backgroundColor: c.bg, borderBottomWidth: border.divider, borderBottomColor: c.line }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: space["2"], minHeight: size.row, paddingHorizontal: space["3"] }}>
        {onBack ? (
          <IconButton label={backLabel} variant="ghost" onPress={onBack}>
            <Icon icon={ArrowLeft} />
          </IconButton>
        ) : null}
        <Text variant="h3" role="heading" aria-level={1} numberOfLines={1} style={{ flex: 1, marginLeft: onBack ? 0 : space["1"] }}>
          {title}
        </Text>
        {actions}
      </View>
    </View>
  );
}

/* ---------------------------------------------------------------- BottomTabBar */

export interface TabBarItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** A count on the icon, for example new orders. */
  count?: number | undefined;
  countLabel?: string | undefined;
}

export interface BottomTabBarProps {
  items: TabBarItem[];
  current: string;
  onSelect: (id: string) => void;
  /** Names the bar for screen readers, for example "Main". */
  label: string;
}

/** The bar along the bottom (decision 40C). The current tab has a thick bar on top and the lime tint, not colour alone. */
export function BottomTabBar({ items, current, onSelect, label }: BottomTabBarProps) {
  const theme = useNpTheme();
  const c = themes[theme.name].colors;
  const haptics = useHaptics();
  const insets = useSafeAreaInsets();
  return (
    <View role="tablist" aria-label={label} style={{ flexDirection: "row", paddingBottom: insets.bottom, backgroundColor: c.surface, borderTopWidth: border.sticker, borderTopColor: c.border }}>
      {items.map((item) => {
        const selected = item.id === current;
        return (
          <PressableScale
            key={item.id}
            scale="none"
            role="tab"
            aria-selected={selected}
            aria-label={item.count ? `${item.label}, ${item.count} ${item.countLabel ?? ""}`.trim() : item.label}
            onPress={() => {
              if (!selected) haptics.tap();
              onSelect(item.id);
            }}
            style={{ flex: 1, minHeight: size.row, alignItems: "center", justifyContent: "center", gap: space["0.5"], paddingVertical: space["2"], backgroundColor: selected ? c.tint : "transparent" }}
          >
            <View style={{ position: "absolute", top: 0, left: 0, right: 0, height: border.ring, backgroundColor: selected ? c.action : "transparent" }} />
            {/* Badge pins its child to the start edge, so this wrapper keeps the icon centred above the label. */}
            <View testID={`tab-icon-${item.id}`} style={{ alignItems: "center" }}>
              <Badge count={item.count ?? 0} {...(item.countLabel ? { label: item.countLabel } : {})}>
                <Icon icon={item.icon} tone={selected ? "default" : "muted"} />
              </Badge>
            </View>
            <Text variant="caption" tone={selected ? "default" : "muted"} aria-hidden>
              {item.label}
            </Text>
          </PressableScale>
        );
      })}
    </View>
  );
}
