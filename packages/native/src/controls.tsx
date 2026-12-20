import { Check, Eye, EyeOff, Minus, Plus, Search, X } from "lucide-react-native";
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, Animated, Easing, Platform, ScrollView, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from "react-native";
import { border, boxShadow, hitSlopFor, motion, radius, size, space, sticker, textStyle, themes } from "./core.js";
import { useHaptics } from "./haptics.js";
import { Icon } from "./icon.js";
import { PressableScale, type PressableScaleProps } from "./press.js";
import { useReducedMotion } from "./reduced-motion.js";
import { Text } from "./text.js";
import { useNpTheme, useThemeMode, type ThemeMode } from "./theme.js";

/* ---------------------------------------------------------------- IconButton */

export interface IconButtonProps extends Omit<PressableScaleProps, "children" | "aria-label"> {
  /** What the button does. Required, because the button has no visible text. */
  label: string;
  /** secondary is the default sticker. ghost has no border or shadow, for quiet places such as a header. */
  variant?: "secondary" | "primary" | "ghost" | undefined;
  /** One icon, usually <Icon icon={...} />. */
  children: ReactNode;
}

/** A square 44 pt button with one icon (decisions 4B, 2C). */
export function IconButton({ label, variant = "secondary", disabled, style, children, ...rest }: IconButtonProps) {
  const theme = useNpTheme();
  const base: ViewStyle = {
    width: size.control,
    height: size.control,
    alignItems: "center",
    justifyContent: "center",
    ...(variant === "ghost" ? { borderRadius: radius.control } : sticker(theme.name, { radius: "control", shadow: "sm", fill: variant === "primary" ? "action" : "surface" })),
    ...(disabled ? { opacity: 0.5, boxShadow: [] } : null),
  };
  return (
    <PressableScale {...rest} scale="small" role="button" aria-label={label} aria-disabled={!!disabled} disabled={disabled} style={[base, style]}>
      {children}
    </PressableScale>
  );
}

/* ---------------------------------------------------------------- Field and inputs */

interface FieldState {
  label: string;
  invalid: boolean;
  required: boolean;
  hint: string | undefined;
}
const FieldContext = createContext<FieldState | null>(null);

export interface FieldProps {
  label: string;
  /** One line that helps, shown under the control. */
  help?: string | undefined;
  /** What is wrong and how to fix it. Shown with an icon, never colour alone, and announced to screen readers. */
  error?: string | undefined;
  required?: boolean | undefined;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

/** Label above, control, then help or error (decision 18A). The input inside picks up the label and the error. */
export function Field({ label, help, error, required = false, children, style }: FieldProps) {
  const message = error ?? help;
  return (
    <FieldContext.Provider value={{ label, invalid: !!error, required, hint: message }}>
      <View style={[{ gap: space["2"] }, style]}>
        <Text variant="label">
          {label}
          {required ? <Text variant="label" tone="danger">{" *"}</Text> : null}
        </Text>
        {children}
        {message ? (
          <View style={{ flexDirection: "row", gap: space["2"], alignItems: "flex-start" }} role={error ? "alert" : undefined} aria-live={error ? "assertive" : undefined}>
            {error ? <Icon icon={X} size="sm" tone="danger" /> : null}
            <Text variant="small" tone={error ? "danger" : "muted"} style={{ flexShrink: 1 }}>
              {message}
            </Text>
          </View>
        ) : null}
      </View>
    </FieldContext.Provider>
  );
}

export interface InputProps extends Omit<TextInputProps, "style" | "placeholderTextColor"> {
  invalid?: boolean | undefined;
  style?: StyleProp<ViewStyle>;
  /** Draws inside the box before the text, such as a search icon. */
  leading?: ReactNode;
  /** Draws inside the box after the text, such as a clear key. */
  trailing?: ReactNode;
}

/** The sticker text box. Focus gives it the hard focus shadow (decision 18A). Put it in a Field for the label and the error. */
export function Input({ invalid, style, leading, trailing, multiline, onFocus, onBlur, onSubmitEditing, accessibilityLabel, ...rest }: InputProps) {
  const theme = useNpTheme();
  const field = useContext(FieldContext);
  const form = useContext(FormContext);
  const formId = useId();
  const inputRef = useRef<TextInput>(null);
  useEffect(() => {
    if (!form || multiline) return;
    return form.register(formId, () => inputRef.current?.focus());
    // The form's register function never changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form?.register, formId, multiline]);
  const inForm = Boolean(form) && !multiline;
  const last = inForm ? form?.isLast(formId) ?? true : false;
  const c = themes[theme.name].colors;
  const [focused, setFocused] = useState(false);
  const bad = invalid ?? field?.invalid ?? false;
  const box: ViewStyle = {
    ...sticker(theme.name, { radius: "control", shadow: "none", borderColor: bad ? "danger" : "border" }),
    flexDirection: "row",
    alignItems: multiline ? "flex-start" : "center",
    gap: space["2"],
    minHeight: multiline ? size.control * 2 : size.control,
    paddingHorizontal: space["4"],
    boxShadow: focused ? boxShadow(themes[theme.name].shadow.focusField) : [],
  };
  return (
    <View style={[box, style]}>
      {leading}
      <TextInput
        {...rest}
        ref={inputRef}
        multiline={multiline}
        {...(inForm
          ? {
              returnKeyType: rest.returnKeyType ?? (last ? "done" : "next"),
              submitBehavior: last ? ("blurAndSubmit" as const) : ("submit" as const),
              onSubmitEditing: (e: Parameters<NonNullable<TextInputProps["onSubmitEditing"]>>[0]) => {
                if (onSubmitEditing) onSubmitEditing(e);
                else form?.next(formId);
              },
            }
          : { onSubmitEditing })}
        accessibilityLabel={accessibilityLabel ?? field?.label}
        aria-invalid={bad}
        aria-required={field?.required}
        placeholderTextColor={c.fgSubtle}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[{ flex: 1, minWidth: 0, paddingVertical: space["2.5"], ...textStyle("body", c.fg) }, Platform.OS === "web" ? ({ outlineStyle: "none" } as object) : null]}
      />
      {trailing}
    </View>
  );
}

/* ---------------------------------------------------------------- Form and PasswordInput */

interface FormApi {
  register: (id: string, focus: () => void) => () => void;
  isLast: (id: string) => boolean;
  next: (id: string) => void;
}
const FormContext = createContext<FormApi | null>(null);

export interface FormProps {
  children: ReactNode;
  /** Called when the person presses the last field's key on the keyboard. The same as pressing the form's main button. */
  onSubmit: () => void;
}

/**
 * Wrap the inputs of a form in this. The keyboard's key then reads Next on every field but the last and moves the cursor to
 * the next input; on the last field it reads Done and calls onSubmit. Order is the order the inputs appear on screen.
 */
export function Form({ children, onSubmit }: FormProps) {
  const entries = useRef<{ id: string; focus: () => void }[]>([]);
  const [version, setVersion] = useState(0);
  const submitRef = useRef(onSubmit);
  submitRef.current = onSubmit;
  const register = useCallback((id: string, focus: () => void) => {
    entries.current.push({ id, focus });
    setVersion((v) => v + 1);
    return () => {
      entries.current = entries.current.filter((e) => e.id !== id);
      setVersion((v) => v + 1);
    };
  }, []);
  const api = useMemo<FormApi>(
    () => ({
      register,
      isLast: (id) => entries.current[entries.current.length - 1]?.id === id,
      next: (id) => {
        const i = entries.current.findIndex((e) => e.id === id);
        const target = entries.current[i + 1];
        if (target) target.focus();
        else submitRef.current();
      },
    }),
    // version makes every input read its place again when a field comes or goes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [register, version],
  );
  return <FormContext.Provider value={api}>{children}</FormContext.Provider>;
}

export interface PasswordInputProps extends Omit<InputProps, "secureTextEntry" | "trailing" | "leading" | "multiline"> {
  /** The words on the key while the password is hidden. */
  showLabel?: string | undefined;
  /** The words on the key while the password is shown. */
  hideLabel?: string | undefined;
  /** "new" for a sign-up or a change, so the phone offers to save a strong password. Default "current". */
  purpose?: "current" | "new" | undefined;
}

/** A password field with an eye key at the end that shows or hides the password. Put it in a Field. */
export function PasswordInput({ showLabel = "Show", hideLabel = "Hide", purpose = "current", ...rest }: PasswordInputProps) {
  const [shown, setShown] = useState(false);
  return (
    <Input
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete={purpose === "new" ? "new-password" : "current-password"}
      textContentType={purpose === "new" ? "newPassword" : "password"}
      {...rest}
      secureTextEntry={!shown}
      trailing={
        <IconButton
          label={`${shown ? hideLabel : showLabel} password`}
          variant="ghost"
          onPress={() => setShown((v) => !v)}
          style={{ width: size.controlSmall, height: size.controlSmall, marginRight: -space["3"] }}
        >
          <Icon icon={shown ? EyeOff : Eye} size="sm" />
        </IconButton>
      }
    />
  );
}

export function Textarea(props: Omit<InputProps, "multiline">) {
  return <Input {...props} multiline textAlignVertical="top" />;
}

export interface SearchBarProps extends Omit<InputProps, "leading" | "trailing" | "value" | "onChangeText" | "returnKeyType"> {
  value: string;
  onValueChange: (value: string) => void;
  /** Called when the person presses the search key on the keyboard. */
  onSearch?: ((value: string) => void) | undefined;
  clearLabel?: string | undefined;
}

/** Search first (decision 34A): a search icon, a clear key that appears once there is text, and the keyboard's search key. */
export function SearchBar({ value, onValueChange, onSearch, clearLabel = "Clear search", placeholder = "Search", accessibilityLabel = "Search", ...rest }: SearchBarProps) {
  return (
    <Input
      {...rest}
      value={value}
      onChangeText={onValueChange}
      placeholder={placeholder}
      accessibilityLabel={accessibilityLabel}
      returnKeyType="search"
      onSubmitEditing={() => onSearch?.(value)}
      leading={<Icon icon={Search} />}
      trailing={
        value ? (
          <IconButton label={clearLabel} variant="ghost" onPress={() => onValueChange("")} style={{ width: size.controlSmall, height: size.controlSmall, marginRight: -space["3"] }}>
            <Icon icon={X} size="sm" />
          </IconButton>
        ) : null
      }
    />
  );
}

/* ---------------------------------------------------------------- Checkbox, Radio, Switch */

const row = { flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.control } as const;

export interface CheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean | undefined;
  /** Shows a dash for a select-all box when only some rows are chosen. */
  indeterminate?: boolean | undefined;
}

export function Checkbox({ checked, onCheckedChange, label, disabled, indeterminate }: CheckboxProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const on = checked || indeterminate;
  return (
    <PressableScale
      scale="none"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : checked}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={() => {
        haptics.tap();
        onCheckedChange(!checked);
      }}
      style={[row, disabled ? { opacity: 0.5 } : null]}
    >
      <View style={{ width: size.check, height: size.check, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "chip", shadow: "none", fill: on ? "action" : "surface" }) }}>
        {on ? <Icon icon={indeterminate && !checked ? Minus : Check} size="sm" tone="inverse" /> : null}
      </View>
      <Text style={{ flexShrink: 1 }}>{label}</Text>
    </PressableScale>
  );
}

interface RadioState {
  value: string | undefined;
  select: (value: string) => void;
}
const RadioContext = createContext<RadioState | null>(null);

export interface RadioGroupProps {
  value: string | undefined;
  onValueChange: (value: string) => void;
  /** Names the group for screen readers, for example "Delivery slot". */
  label: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function RadioGroup({ value, onValueChange, label, children, style }: RadioGroupProps) {
  return (
    <RadioContext.Provider value={{ value, select: onValueChange }}>
      <View role="radiogroup" aria-label={label} style={[{ gap: space["2"] }, style]}>
        {children}
      </View>
    </RadioContext.Provider>
  );
}

function useRadio(value: string) {
  const group = useContext(RadioContext);
  const haptics = useHaptics();
  if (!group) throw new Error("Radio needs a RadioGroup around it.");
  return { selected: group.value === value, choose: () => { haptics.tap(); group.select(value); } };
}

export interface RadioProps {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export function Radio({ value, label, disabled }: RadioProps) {
  const theme = useNpTheme();
  const { selected, choose } = useRadio(value);
  const c = themes[theme.name].colors;
  return (
    <PressableScale scale="none" role="radio" aria-checked={selected} aria-disabled={!!disabled} disabled={disabled} onPress={choose} style={[row, disabled ? { opacity: 0.5 } : null]}>
      <View style={{ width: size.check, height: size.check, alignItems: "center", justifyContent: "center", ...sticker(theme.name, { radius: "round", shadow: "none" }) }}>
        {selected ? <View style={{ width: space["3"], height: space["3"], borderRadius: radius.round, backgroundColor: c.action }} /> : null}
      </View>
      <Text style={{ flexShrink: 1 }}>{label}</Text>
    </PressableScale>
  );
}

export interface RadioTileProps {
  value: string;
  title: string;
  description?: string | undefined;
  /** Something on the right, such as a price. */
  trailing?: ReactNode;
  disabled?: boolean | undefined;
}

/** A big choice such as a delivery slot or a way to pay (decision 22B). The chosen tile gets the lime tint and the sticker shadow. */
export function RadioTile({ value, title, description, trailing, disabled }: RadioTileProps) {
  const theme = useNpTheme();
  const { selected, choose } = useRadio(value);
  return (
    <PressableScale
      scale="default"
      role="radio"
      aria-checked={selected}
      aria-disabled={!!disabled}
      disabled={disabled}
      onPress={choose}
      style={[
        { flexDirection: "row", alignItems: "center", gap: space["3"], minHeight: size.row, padding: space["4"], ...sticker(theme.name, { radius: "control", shadow: selected ? "sm" : "none", fill: selected ? "tint" : "surface" }) },
        disabled ? { opacity: 0.5 } : null,
      ]}
    >
      <View style={{ flex: 1, gap: space["1"] }}>
        <Text variant="label">{title}</Text>
        {description ? <Text variant="small" tone="muted">{description}</Text> : null}
      </View>
      {trailing}
    </PressableScale>
  );
}

export interface SwitchProps {
  value: boolean;
  onValueChange: (value: boolean) => void;
  /** Says what the switch controls, for example "Online". Shown beside the switch. */
  label: string;
  /** One line of help under the label. */
  description?: string | undefined;
  disabled?: boolean | undefined;
}

const knob = size.switchHeight - border.sticker * 2 - space["1"];

/** A 52 by 30 pt switch (decision 20B). The knob slides, or jumps when reduced motion is on. */
export function Switch({ value, onValueChange, label, description, disabled }: SwitchProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const reduced = useReducedMotion();
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(x, { toValue: value ? 1 : 0, duration: reduced ? 0 : motion.duration.fast, easing: Easing.bezier(...motion.ease.spring), useNativeDriver: Platform.OS !== "web" }).start();
  }, [value, reduced, x]);
  const travel = size.switchWidth - border.sticker * 2 - knob - space["1"];
  const c = themes[theme.name].colors;
  const control = (
    <PressableScale
      scale="none"
      role="switch"
      aria-label={label}
      aria-checked={value}
      aria-disabled={!!disabled}
      disabled={disabled}
      hitSlop={hitSlopFor(size.switchHeight)}
      onPress={() => {
        haptics.tap();
        onValueChange(!value);
      }}
      style={[{ width: size.switchWidth, height: size.switchHeight, justifyContent: "center", paddingHorizontal: space["0.5"], ...sticker(theme.name, { radius: "round", shadow: "none", fill: value ? "action" : "surface2" }) }, disabled ? { opacity: 0.5 } : null]}
    >
      <Animated.View
        style={{ width: knob, height: knob, borderRadius: radius.round, borderWidth: border.sticker, borderColor: c.border, backgroundColor: value ? c.onAction : c.surface, transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [space["0.5"], travel] }) }] }}
      />
    </PressableScale>
  );
  return (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: space["3"] }}>
      <View style={{ flex: 1, gap: space["0.5"] }}>
        <Text variant="label" aria-hidden>
          {label}
        </Text>
        {description ? (
          <Text variant="small" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      {control}
    </View>
  );
}

/* ---------------------------------------------------------------- QuantityStepper */

export interface QuantityStepperProps {
  value: number;
  onValueChange: (value: number) => void;
  min?: number | undefined;
  max?: number | undefined;
  /** Names the stepper, for example "Money plant quantity". The keys say "Decrease money plant quantity". */
  label?: string | undefined;
}

/** One sticker box with two 44 pt keys and the number between (decision 21B). The number is announced when it changes. */
export function QuantityStepper({ value, onValueChange, min = 1, max = 99, label = "Quantity" }: QuantityStepperProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const c = themes[theme.name].colors;
  const change = (next: number) => {
    const clamped = Math.min(max, Math.max(min, next));
    if (clamped === value) return;
    haptics.tap();
    onValueChange(clamped);
    void AccessibilityInfo.announceForAccessibility?.(`${label} ${clamped}`);
  };
  const key = (name: string, icon: typeof Plus, disabled: boolean, next: number) => (
    <PressableScale scale="small" role="button" aria-label={name} aria-disabled={disabled} disabled={disabled} onPress={() => change(next)} style={{ width: size.control, height: size.control, alignItems: "center", justifyContent: "center", opacity: disabled ? 0.4 : 1 }}>
      <Icon icon={icon} />
    </PressableScale>
  );
  return (
    <View role="group" aria-label={label} style={{ flexDirection: "row", alignItems: "center", alignSelf: "flex-start", ...sticker(theme.name, { radius: "control", shadow: "sm" }) }}>
      {key(`Decrease ${label.toLowerCase()}`, Minus, value <= min, value - 1)}
      <Text variant="label" aria-live="polite" style={{ minWidth: size.control - space["4"], textAlign: "center", color: c.fg }}>
        {value}
      </Text>
      {key(`Increase ${label.toLowerCase()}`, Plus, value >= max, value + 1)}
    </View>
  );
}

/* ---------------------------------------------------------------- Chip and ChipGroup */

export interface ChipProps extends Omit<PressableScaleProps, "children" | "role" | "aria-checked"> {
  selected?: boolean | undefined;
  /** Chips in a group are radio or checkbox buttons; a lone chip is a toggle button. */
  kind?: "toggle" | "radio" | "checkbox" | undefined;
  icon?: ReactNode;
  children: string;
}

/** A 36 pt chip with a 44 pt touch area (decision 19C). Chosen chips fill dark green and say so to screen readers. */
export function Chip({ selected = false, kind = "toggle", icon, children, disabled, style, onPress, ...rest }: ChipProps) {
  const theme = useNpTheme();
  const haptics = useHaptics();
  const c = themes[theme.name].colors;
  return (
    <PressableScale
      {...rest}
      scale="small"
      role={kind === "toggle" ? "button" : kind}
      aria-checked={kind === "toggle" ? undefined : selected}
      aria-pressed={kind === "toggle" ? selected : undefined}
      aria-disabled={!!disabled}
      disabled={disabled}
      hitSlop={hitSlopFor(size.controlSmall)}
      onPress={(e) => {
        haptics.tap();
        onPress?.(e);
      }}
      style={[
        { flexDirection: "row", alignItems: "center", gap: space["2"], minHeight: size.controlSmall, paddingHorizontal: space["3"], ...sticker(theme.name, { radius: "chip", shadow: "none", fill: selected ? "action" : "surface" }), opacity: disabled ? 0.5 : 1 },
        style,
      ]}
    >
      {icon}
      <Text variant="labelSm" style={{ color: selected ? c.onAction : c.fg }}>
        {children}
      </Text>
    </PressableScale>
  );
}

interface ChipGroupState {
  type: "single" | "multiple";
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
}
const ChipGroupContext = createContext<ChipGroupState | null>(null);

interface ChipGroupBase {
  /** Names the group for screen readers, for example "Filter by status". */
  label: string;
  /** One line that scrolls sideways with its scrollbar hidden, like a category row. Otherwise the chips wrap. */
  scroll?: boolean | undefined;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}
export interface ChipGroupSingleProps extends ChipGroupBase {
  type?: "single" | undefined;
  value: string | undefined;
  onValueChange: (value: string | undefined) => void;
  /** Allow choosing the chosen chip again to clear it. */
  clearable?: boolean | undefined;
}
export interface ChipGroupMultipleProps extends ChipGroupBase {
  type: "multiple";
  value: string[];
  onValueChange: (value: string[]) => void;
}
export type ChipGroupProps = ChipGroupSingleProps | ChipGroupMultipleProps;

export function ChipGroup(props: ChipGroupProps) {
  const { label, scroll, children, style } = props;
  const state: ChipGroupState =
    props.type === "multiple"
      ? { type: "multiple", isSelected: (v) => props.value.includes(v), toggle: (v) => props.onValueChange(props.value.includes(v) ? props.value.filter((x) => x !== v) : [...props.value, v]) }
      : { type: "single", isSelected: (v) => props.value === v, toggle: (v) => props.onValueChange(props.value === v && !props.clearable ? props.value : props.value === v ? undefined : v) };
  const inner = { flexDirection: "row", gap: space["2"], alignItems: "center" } as const;
  return (
    <ChipGroupContext.Provider value={state}>
      <View role={props.type === "multiple" ? "group" : "radiogroup"} aria-label={label} style={style}>
        {scroll ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ ...inner, paddingVertical: space["1"], paddingRight: space["4"] }}>
            {children}
          </ScrollView>
        ) : (
          <View style={{ ...inner, flexWrap: "wrap" }}>{children}</View>
        )}
      </View>
    </ChipGroupContext.Provider>
  );
}

export interface ChipGroupItemProps extends Omit<ChipProps, "selected" | "kind" | "onPress"> {
  value: string;
}

export function ChipGroupItem({ value, ...rest }: ChipGroupItemProps) {
  const group = useContext(ChipGroupContext);
  if (!group) throw new Error("ChipGroupItem needs a ChipGroup around it.");
  return <Chip {...rest} kind={group.type === "multiple" ? "checkbox" : "radio"} selected={group.isSelected(value)} onPress={() => group.toggle(value)} />;
}


/* ---------------------------------------------------------------- ThemeModePicker */

export interface ThemeModePickerProps {
  /** Heading read by screen readers. Default "Appearance". */
  label?: string | undefined;
  labels?: { light?: string; dark?: string; system?: string } | undefined;
}

/** Light, Dark or Match phone. Put it in the account or settings screen. The choice is kept by the NpThemeProvider storage. */
export function ThemeModePicker({ label = "Appearance", labels }: ThemeModePickerProps) {
  const { mode, setMode } = useThemeMode();
  const text = { light: "Light", dark: "Dark", system: "Match phone", ...labels };
  return (
    <ChipGroup type="single" label={label} value={mode} onValueChange={(next) => next && setMode(next as ThemeMode)}>
      <ChipGroupItem value="light">{text.light}</ChipGroupItem>
      <ChipGroupItem value="dark">{text.dark}</ChipGroupItem>
      <ChipGroupItem value="system">{text.system}</ChipGroupItem>
    </ChipGroup>
  );
}
