import { ChevronDown, LocateFixed, MapPin } from "lucide-react";
import { buttonClassName } from "./button.js";
import { cx } from "./cx.js";
import { Menu, MenuContent, MenuItem, MenuLabel, MenuRadioGroup, MenuRadioItem, MenuSeparator, MenuTrigger } from "./menu.js";

export interface CityOption {
  /** What the app stores, for example "faisalabad". */
  value: string;
  /** What people read, for example "Faisalabad". */
  label: string;
}

export interface CityPickerProps {
  /** The cities Nursery Panda delivers to. Comes from the backend, so adding a city needs no new screen. */
  cities: CityOption[];
  /** The chosen city's value. */
  value: string;
  onChange: (value: string) => void;
  /** Shows "Use my current location" when given. */
  onUseLocation?: (() => void) | undefined;
  heading?: string | undefined;
  className?: string | undefined;
}

/**
 * The city button for the header (decision F2A): a panel on computers and a sheet on phones (20B).
 * The words follow voice C: facts first, then the next step.
 */
export function CityPicker({ cities, value, onChange, onUseLocation, heading = "Where should we deliver?", className }: CityPickerProps) {
  const current = cities.find((c) => c.value === value)?.label ?? "Choose a city";
  return (
    <Menu>
      <MenuTrigger className={buttonClassName({ variant: "secondary", className: cx("np-city", className) })} aria-label={`${current}, change city`}>
        <MapPin aria-hidden="true" />
        <span className="np-city__label">{current}</span>
        <ChevronDown aria-hidden="true" />
      </MenuTrigger>
      <MenuContent align="start">
        <MenuLabel>{heading}</MenuLabel>
        {onUseLocation ? (
          <>
            <MenuItem icon={<LocateFixed aria-hidden="true" />} onSelect={onUseLocation}>
              Use my current location
            </MenuItem>
            <MenuSeparator />
            <MenuLabel>Or choose a city</MenuLabel>
          </>
        ) : null}
        <MenuRadioGroup value={value} onValueChange={onChange}>
          {cities.map((city) => (
            <MenuRadioItem key={city.value} value={city.value}>
              {city.label}
            </MenuRadioItem>
          ))}
        </MenuRadioGroup>
      </MenuContent>
    </Menu>
  );
}
