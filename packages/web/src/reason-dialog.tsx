import { useEffect, useId, useState, type ReactNode } from "react";
import { Button, type ButtonVariant } from "./button.js";
import { Dialog, DialogContent } from "./dialog.js";
import { Field } from "./field.js";
import { Textarea } from "./input.js";

export interface ReasonDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Read out when the dialog opens, for example "Reject this nursery". */
  title: string;
  description?: string | undefined;
  /** The label of the note box, for example "Reason". */
  label: ReactNode;
  help?: ReactNode;
  /** The confirm button, named for what it does: "Reject", "Suspend", "Cancel order". */
  confirmLabel: string;
  cancelLabel?: string | undefined;
  /** Receives the note with spaces trimmed from both ends. */
  onConfirm: (reason: string) => void;
  /** True while the action is being sent. */
  busy?: boolean | undefined;
  /** Shown under the note box when the action failed. */
  error?: ReactNode;
  confirmVariant?: ButtonVariant | undefined;
}

/** A dialog that asks for a note before an action that someone else will read (reject, suspend, cancel). The confirm button stays off until a note is typed. */
export function ReasonDialog({ open, onOpenChange, title, description, label, help, confirmLabel, cancelLabel = "Cancel", onConfirm, busy = false, error, confirmVariant = "primary" }: ReasonDialogProps) {
  const [reason, setReason] = useState("");
  const formId = useId();
  useEffect(() => {
    if (!open) setReason("");
  }, [open]);
  const note = reason.trim();
  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? undefined : onOpenChange(next))}>
      <DialogContent
        title={title}
        description={description}
        footer={
          <>
            <Button type="submit" form={formId} variant={confirmVariant} disabled={note.length === 0} loading={busy}>
              {confirmLabel}
            </Button>
            <Button type="button" variant="secondary" disabled={busy} onClick={() => onOpenChange(false)}>
              {cancelLabel}
            </Button>
          </>
        }
      >
        <form
          id={formId}
          onSubmit={(event) => {
            event.preventDefault();
            if (note.length > 0 && !busy) onConfirm(note);
          }}
        >
          <Field label={label} help={help} error={error}>
            <Textarea value={reason} onChange={(event) => setReason(event.target.value)} rows={4} />
          </Field>
        </form>
      </DialogContent>
    </Dialog>
  );
}
