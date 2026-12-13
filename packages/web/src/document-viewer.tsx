import { Minus, Plus, RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button, IconButton } from "./button.js";
import { Dialog, DialogContent } from "./dialog.js";

const STEPS = [1, 1.5, 2, 3, 4] as const;

export interface DocumentViewerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The document's name, for example "CNIC front". */
  title: string;
  /** An image is shown in the dialog with zoom. A PDF opens in a new tab. */
  kind: "image" | "pdf";
  src: string;
  /** What the image shows, for screen readers. Defaults to the title. */
  alt?: string | undefined;
  labels?: { zoomIn?: string; zoomOut?: string; reset?: string; openInTab?: string; failed?: string; close?: string };
}

/** Shows an uploaded document: an image with zoom buttons in a dialog, or a link that opens a PDF in a new tab. */
export function DocumentViewer({ open, onOpenChange, title, kind, src, alt, labels }: DocumentViewerProps) {
  const text = { zoomIn: "Zoom in", zoomOut: "Zoom out", reset: "Reset zoom", openInTab: "Open in a new tab", failed: "This file could not be shown.", close: "Close", ...labels };
  const [step, setStep] = useState(0);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setStep(0);
    setFailed(false);
  }, [open, src]);
  const zoom = STEPS[step] ?? 1;
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} closeLabel={text.close} className="np-viewer">
        {kind === "pdf" ? (
          <Button asChild variant="secondary">
            <a href={src} target="_blank" rel="noopener noreferrer">
              {text.openInTab}
            </a>
          </Button>
        ) : (
          <>
            <div className="np-viewer__tools">
              <IconButton label={text.zoomOut} disabled={step === 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
                <Minus aria-hidden="true" />
              </IconButton>
              <IconButton label={text.zoomIn} disabled={step === STEPS.length - 1} onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}>
                <Plus aria-hidden="true" />
              </IconButton>
              <IconButton label={text.reset} disabled={step === 0} onClick={() => setStep(0)}>
                <RotateCcw aria-hidden="true" />
              </IconButton>
            </div>
            {failed ? (
              <p role="alert" className="np-viewer__failed">
                {text.failed}
              </p>
            ) : (
              <div className="np-viewer__stage np-ring" role="region" aria-label={title} tabIndex={0}>
                <img className="np-viewer__image" src={src} alt={alt ?? title} style={{ "--np-viewer-zoom": String(zoom) } as React.CSSProperties} onError={() => setFailed(true)} />
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
