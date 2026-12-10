import { formatPrice } from "@nurserypanda/tokens/format";
import { CircleAlert } from "lucide-react";
import { useId } from "react";
import { Checkbox, Radio, RadioGroup } from "./choice.js";
import { cx } from "./cx.js";

export interface OptionData {
  value: string;
  label: string;
  /** What this option adds to the price, in rupees. Leave out when it adds nothing. */
  price?: number | undefined;
  disabled?: boolean | undefined;
}

export interface OptionGroupData {
  id: string;
  title: string;
  required?: boolean | undefined;
  /** "single" lets one be chosen, "multiple" lets several. */
  type: "single" | "multiple";
  options: OptionData[];
}

/** Ids of the required groups that have nothing chosen yet. While this is not empty, Add stays off. */
export function missingRequiredOptions(groups: OptionGroupData[], selected: Record<string, string[]>): string[] {
  return groups.filter((g) => g.required && (selected[g.id]?.length ?? 0) === 0).map((g) => g.id);
}

export interface OptionGroupProps {
  group: OptionGroupData;
  /** Values chosen in this group. */
  value: string[];
  onChange: (value: string[]) => void;
  /** Shown under the group, for example "Choose a pot to continue." */
  error?: string | undefined;
  labels?: { required?: string; optional?: string } | undefined;
  className?: string | undefined;
}

function optionLabel(o: OptionData) {
  return (
    <>
      <span>{o.label}</span>
      {o.price !== undefined && o.price > 0 ? <span className="np-option-group__price">+ {formatPrice(o.price)}</span> : null}
    </>
  );
}

/** A choice on a plant, such as the pot, with the price each option adds. Required groups say so and block Add until one is chosen. */
export function OptionGroup({ group, value, onChange, error, labels, className }: OptionGroupProps) {
  const id = useId();
  const tag = group.required ? (labels?.required ?? "Required") : (labels?.optional ?? "Optional");
  const errorId = `${id}-error`;
  const common = {
    "aria-labelledby": `${id}-title`,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : undefined,
  };
  return (
    <div className={cx("np-option-group", error && "np-option-group--invalid", className)}>
      <div className="np-option-group__head">
        <p className="np-option-group__title" id={`${id}-title`}>
          {group.title}
        </p>
        <span className={cx("np-option-group__tag", group.required && "np-option-group__tag--required")}>{tag}</span>
      </div>
      {group.type === "single" ? (
        <RadioGroup {...common} aria-required={group.required ? true : undefined} value={value[0] ?? ""} onValueChange={(v) => onChange([v])}>
          {group.options.map((o) => (
            <Radio key={o.value} value={o.value} label={optionLabel(o)} disabled={o.disabled} />
          ))}
        </RadioGroup>
      ) : (
        <div role="group" {...common} className="np-option-group__checks">
          {group.options.map((o) => (
            <Checkbox
              key={o.value}
              label={optionLabel(o)}
              disabled={o.disabled}
              checked={value.includes(o.value)}
              onCheckedChange={(on) => onChange(on === true ? [...value, o.value] : value.filter((x) => x !== o.value))}
            />
          ))}
        </div>
      )}
      {error ? (
        <p id={errorId} role="alert" className="np-option-group__error">
          <CircleAlert aria-hidden="true" />
          {error}
        </p>
      ) : null}
    </div>
  );
}
