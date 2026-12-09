import { CircleAlert } from "lucide-react";
import { createContext, useContext, useId, type ReactNode } from "react";
import { cx } from "./cx.js";

interface FieldState {
  id: string;
  describedBy: string | undefined;
  invalid: boolean;
}
const FieldContext = createContext<FieldState | null>(null);

/** What a control inside a Field needs: its id, the help and error ids, and whether it is invalid. */
export function useFieldControl(own: { id?: string | undefined; "aria-describedby"?: string | undefined; invalid?: boolean | undefined; "aria-invalid"?: boolean | "true" | "false" | "grammar" | "spelling" | undefined }) {
  const field = useContext(FieldContext);
  const describedBy = [own["aria-describedby"], field?.describedBy].filter(Boolean).join(" ") || undefined;
  const invalid = own.invalid ?? field?.invalid ?? (own["aria-invalid"] === true || own["aria-invalid"] === "true");
  return { id: own.id ?? field?.id, "aria-describedby": describedBy, "aria-invalid": invalid ? true : undefined } as const;
}

export interface FieldProps {
  label: ReactNode;
  /** Quiet text under the control. */
  help?: ReactNode;
  /** What is wrong and how to fix it. Shown with an icon, never by colour alone. */
  error?: ReactNode;
  /** Adds "Optional" after the label. Fields are required unless you say so. */
  optional?: boolean | undefined;
  id?: string | undefined;
  className?: string | undefined;
  children: ReactNode;
}

/** Label above, control, then help or error (decision 18A). Wraps Input, Textarea, Select and SearchBar. */
export function Field({ label, help, error, optional, id, className, children }: FieldProps) {
  const auto = useId();
  const controlId = id ?? auto;
  const helpId = `${controlId}-help`;
  const errorId = `${controlId}-error`;
  const describedBy = [error ? errorId : null, help ? helpId : null].filter(Boolean).join(" ") || undefined;
  return (
    <FieldContext.Provider value={{ id: controlId, describedBy, invalid: Boolean(error) }}>
      <div className={cx("np-field", className)} data-invalid={error ? "" : undefined}>
        <label className="np-field__label" htmlFor={controlId}>
          {label}
          {optional ? <span className="np-field__optional">Optional</span> : null}
        </label>
        {children}
        {help ? (
          <p className="np-field__help" id={helpId}>
            {help}
          </p>
        ) : null}
        {error ? (
          <p className="np-field__error" id={errorId} aria-live="polite">
            <CircleAlert aria-hidden="true" />
            <span>{error}</span>
          </p>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}
