import { Check, Minus } from "lucide-react";
import { Checkbox as RadixCheckbox, RadioGroup as RadixRadioGroup, Switch as RadixSwitch } from "radix-ui";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { cx } from "./cx.js";

// Small yes or no controls (decision 19C: plain sticker controls). Big choices use RadioTile.

export interface CheckboxProps extends Omit<ComponentPropsWithRef<typeof RadixCheckbox.Root>, "children"> {
  label: ReactNode;
  description?: ReactNode;
}

export function Checkbox({ label, description, className, id, ...rest }: CheckboxProps) {
  return (
    <label className={cx("np-choice", className)}>
      <RadixCheckbox.Root {...rest} {...(id ? { id } : {})} className="np-check np-ring">
        <RadixCheckbox.Indicator className="np-check__mark">
          {rest.checked === "indeterminate" ? <Minus aria-hidden="true" /> : <Check aria-hidden="true" />}
        </RadixCheckbox.Indicator>
      </RadixCheckbox.Root>
      <span className="np-choice__text">
        <span className="np-choice__label">{label}</span>
        {description ? <span className="np-choice__description">{description}</span> : null}
      </span>
    </label>
  );
}

export function RadioGroup({ className, ...rest }: ComponentPropsWithRef<typeof RadixRadioGroup.Root>) {
  return <RadixRadioGroup.Root {...rest} className={cx("np-radiogroup", className)} />;
}

export interface RadioProps extends Omit<ComponentPropsWithRef<typeof RadixRadioGroup.Item>, "children"> {
  label: ReactNode;
  description?: ReactNode;
}

export function Radio({ label, description, className, ...rest }: RadioProps) {
  return (
    <label className={cx("np-choice", className)}>
      <RadixRadioGroup.Item {...rest} className="np-radio np-ring">
        <RadixRadioGroup.Indicator className="np-radio__dot" />
      </RadixRadioGroup.Item>
      <span className="np-choice__text">
        <span className="np-choice__label">{label}</span>
        {description ? <span className="np-choice__description">{description}</span> : null}
      </span>
    </label>
  );
}

export interface RadioTileProps extends Omit<ComponentPropsWithRef<typeof RadixRadioGroup.Item>, "children" | "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Shown on the right, for example a price. */
  aside?: ReactNode;
  /** A small photo on the left, for example the pot a plant comes in. */
  image?: string | undefined;
}

/** A big tappable tile for one choice among a few, such as a delivery slot or a way to pay (decision 19C). */
export function RadioTile({ title, description, aside, image, className, ...rest }: RadioTileProps) {
  return (
    <RadixRadioGroup.Item {...rest} className={cx("np-tile", image && "np-tile--photo", className)}>
      {image ? (
        <span className="np-tile__photo">
          <img src={image} alt="" loading="lazy" />
        </span>
      ) : null}
      <span className="np-tile__title">{title}</span>
      {description ? <span className="np-tile__description">{description}</span> : null}
      {aside ? <span className="np-tile__aside">{aside}</span> : null}
      <RadixRadioGroup.Indicator className="np-tile__tick">
        <Check aria-hidden="true" />
      </RadixRadioGroup.Indicator>
    </RadixRadioGroup.Item>
  );
}

export interface SwitchProps extends Omit<ComponentPropsWithRef<typeof RadixSwitch.Root>, "children"> {
  label: ReactNode;
  description?: ReactNode;
}

export function Switch({ label, description, className, ...rest }: SwitchProps) {
  return (
    <label className={cx("np-choice", "np-choice--switch", className)}>
      <span className="np-choice__text">
        <span className="np-choice__label">{label}</span>
        {description ? <span className="np-choice__description">{description}</span> : null}
      </span>
      <RadixSwitch.Root {...rest} className="np-switch np-ring">
        <RadixSwitch.Thumb className="np-switch__thumb" />
      </RadixSwitch.Root>
    </label>
  );
}
