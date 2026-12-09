import { Check, ChevronDown } from "lucide-react";
import { tokens } from "@horticlub-plant-panda-initiative/tokens/native";
import { Select as RadixSelect } from "radix-ui";
import { cx } from "./cx.js";
import { useFieldControl } from "./field.js";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean | undefined;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string | undefined;
  defaultValue?: string | undefined;
  onValueChange?: ((value: string) => void) | undefined;
  placeholder?: string | undefined;
  name?: string | undefined;
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  id?: string | undefined;
  "aria-label"?: string | undefined;
  "aria-describedby"?: string | undefined;
  className?: string | undefined;
}

/** Dropdown (decision 20B): a panel on computers, a sheet with big rows on phones. */
export function Select({ options, placeholder = "Choose one", className, invalid, id, name, disabled, value, defaultValue, onValueChange, ...aria }: SelectProps) {
  const control = useFieldControl({ id, "aria-describedby": aria["aria-describedby"], invalid });
  return (
    <RadixSelect.Root {...(value !== undefined ? { value } : {})} {...(defaultValue !== undefined ? { defaultValue } : {})} {...(onValueChange ? { onValueChange } : {})} {...(name ? { name } : {})} {...(disabled ? { disabled } : {})}>
      <RadixSelect.Trigger
        {...control}
        aria-label={aria["aria-label"]}
        className={cx("np-input", "np-select__trigger", className)}
      >
        <span className="np-select__value">
          <RadixSelect.Value placeholder={placeholder} />
        </span>
        <RadixSelect.Icon asChild>
          <ChevronDown aria-hidden="true" />
        </RadixSelect.Icon>
      </RadixSelect.Trigger>
      <RadixSelect.Portal>
        <RadixSelect.Content className="np-select__content" position="popper" sideOffset={tokens.space["2"]} collisionPadding={tokens.space["2"]}>
          <RadixSelect.Viewport className="np-select__viewport">
            {options.map((o) => (
              <RadixSelect.Item key={o.value} value={o.value} disabled={o.disabled} className="np-select__item">
                <RadixSelect.ItemText>{o.label}</RadixSelect.ItemText>
                <RadixSelect.ItemIndicator className="np-select__check">
                  <Check aria-hidden="true" />
                </RadixSelect.ItemIndicator>
              </RadixSelect.Item>
            ))}
          </RadixSelect.Viewport>
        </RadixSelect.Content>
      </RadixSelect.Portal>
    </RadixSelect.Root>
  );
}
