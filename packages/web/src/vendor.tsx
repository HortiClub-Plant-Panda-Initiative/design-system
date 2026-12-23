import { formatPrice } from "@nurserypanda/tokens/format";
import { BellRing, Check, ChevronRight, Image as ImageIcon, Plus, Store, Trash } from "lucide-react";
import { Dialog as RadixDialog } from "radix-ui";
import { useId, useRef, useState, type ChangeEvent, type DragEvent, type ElementType, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { Badge, StatusLabel, type StatusTone } from "./badge.js";
import { Button, IconButton } from "./button.js";
import { cx } from "./cx.js";
import { Select } from "./select.js";
import { Switch } from "./choice.js";
import { QuantityStepper } from "./stepper.js";
import { Progress } from "./loading.js";
import { Price } from "./price.js";

export interface StickyActionBarProps {
  children: ReactNode;
  /** Keeps the bar above the tab bar on phones. Leave on inside a PortalLayout. */
  aboveTabBar?: boolean | undefined;
  className?: string | undefined;
}

/** The Save and Cancel row of a long form. It stays at the bottom of the screen while the form scrolls. */
export function StickyActionBar({ children, aboveTabBar = true, className }: StickyActionBarProps) {
  return <div className={cx("np-action-bar", aboveTabBar && "np-action-bar--above-tabs", className)}>{children}</div>;
}

/** Where an order stands for the nursery. */
export type VendorOrderStage = "new" | "preparing" | "ready" | "with-rider" | "done" | "cancelled";

const STAGE: Record<VendorOrderStage, { tone: StatusTone; label: string; pickupLabel?: string }> = {
  new: { tone: "warning", label: "New" },
  preparing: { tone: "info", label: "Preparing" },
  ready: { tone: "success", label: "Ready for the rider", pickupLabel: "Ready to collect" },
  "with-rider": { tone: "info", label: "With the rider" },
  done: { tone: "success", label: "Delivered", pickupLabel: "Picked up" },
  cancelled: { tone: "danger", label: "Cancelled" },
};

export interface VendorOrderCardProps {
  orderNumber: string;
  /** First name only. */
  customerName: string;
  stage: VendorOrderStage;
  pickup?: boolean | undefined;
  /** For example "2 plants and 1 pot". */
  itemsSummary: string;
  total: number;
  /** Whole minutes since the order was placed. */
  minutesWaiting: number;
  /** For example "Pay on delivery". */
  paymentNote?: string | undefined;
  /** Past this many minutes the waiting time turns red. Default 3. */
  urgentAfter?: number | undefined;
  href?: string | undefined;
  /** The big buttons, such as Accept and Reject. */
  actions?: ReactNode;
  className?: string | undefined;
}

/** One order in the nursery's list: who, what, how much, how long it has waited, and the next step. */
export function VendorOrderCard({ orderNumber, customerName, stage, pickup = false, itemsSummary, total, minutesWaiting, paymentNote, urgentAfter = 3, href, actions, className }: VendorOrderCardProps) {
  const waiting = stage === "new";
  const info = STAGE[stage];
  const urgent = waiting && minutesWaiting >= urgentAfter;
  return (
    <article className={cx("np-card", "np-vorder", urgent && "np-vorder--urgent", className)}>
      <div className="np-card__body">
        <div className="np-vorder__head">
          <h3 className="np-card__title">
            {href ? (
              <a className="np-card__link" href={href}>
                {customerName}
              </a>
            ) : (
              customerName
            )}
          </h3>
          <StatusLabel tone={info.tone}>{(pickup ? info.pickupLabel : undefined) ?? info.label}</StatusLabel>
        </div>
        <p className="np-vorder__meta">
          Order {orderNumber}
          {pickup ? ", pickup" : ", delivery"}
          {waiting ? <span className="np-vorder__wait">{`, waiting ${minutesWaiting} min`}</span> : null}
        </p>
        <p className="np-vorder__items">{itemsSummary}</p>
        <div className="np-vorder__foot">
          <span className="np-vorder__total">
            <Price amount={total} />
            {paymentNote ? <span className="np-vorder__note">{paymentNote}</span> : null}
          </span>
        </div>
        {actions ? <div className="np-vorder__actions">{actions}</div> : null}
      </div>
    </article>
  );
}

export interface NewOrderAlertProps {
  open: boolean;
  orderNumber: string;
  customerName: string;
  itemsSummary: string;
  total: number;
  pickup?: boolean | undefined;
  /** Seconds since the order was placed. Past 180 the alert shows a red line. */
  waitingSeconds?: number | undefined;
  onAccept: () => void;
  onReject: () => void;
  /** Opens the order without answering it. */
  onOpen: () => void;
  /** True while the answer is being sent: Accept shows it is working and the other buttons stop. */
  busy?: boolean | undefined;
}

/** The full-screen new order alert. It cannot be dismissed by Escape or by a tap outside: the nursery has to accept, reject or open the order. The sound lives in the app, not here. */
export function NewOrderAlert({ open, orderNumber, customerName, itemsSummary, total, pickup = false, waitingSeconds = 0, onAccept, onReject, onOpen, busy = false }: NewOrderAlertProps) {
  const late = waitingSeconds >= 180;
  return (
    <RadixDialog.Root open={open}>
      <RadixDialog.Portal>
        <RadixDialog.Overlay className="np-overlay" />
        <RadixDialog.Content
          role="alertdialog"
          className="np-dialog np-new-order"
          aria-describedby={`np-new-order-${orderNumber}`}
          onEscapeKeyDown={(e) => e.preventDefault()}
          onPointerDownOutside={(e) => e.preventDefault()}
          onInteractOutside={(e) => e.preventDefault()}
        >
          <span className="np-new-order__bell" aria-hidden="true">
            <BellRing />
          </span>
          <RadixDialog.Title className="np-new-order__title">New order</RadixDialog.Title>
          <RadixDialog.Description id={`np-new-order-${orderNumber}`} className="np-new-order__summary">
            {customerName}, order {orderNumber}. {itemsSummary}. {pickup ? "Customer collects." : "Delivery."}
          </RadixDialog.Description>
          <p className="np-new-order__total">
            <Price amount={total} size="large" />
          </p>
          {late ? (
            <p className="np-new-order__late" role="status">
              This order has been waiting more than 3 minutes.
            </p>
          ) : null}
          <div className="np-new-order__actions">
            <Button block loading={busy} onClick={onAccept}>
              Accept
            </Button>
            <Button block variant="secondary" disabled={busy} onClick={onReject}>
              Reject
            </Button>
            <Button block variant="secondary" disabled={busy} onClick={onOpen}>
              Open order
            </Button>
          </div>
        </RadixDialog.Content>
      </RadixDialog.Portal>
    </RadixDialog.Root>
  );
}

export interface DayHours {
  /** False when the nursery is closed that day. */
  open: boolean;
  /** 24-hour "HH:MM". */
  from: string;
  to: string;
}

export interface HoursEditorProps {
  /** Seven days, Monday first. */
  value: DayHours[];
  onChange: (next: DayHours[]) => void;
  className?: string | undefined;
}

const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** "19:00" as "7:00 PM". Values stay 24-hour "HH:MM"; only what a person reads is 12-hour. */
export function twelveHour(time: string): string {
  const [h = "0", m = "00"] = time.split(":");
  const hour = Number(h);
  return `${hour % 12 === 0 ? 12 : hour % 12}:${m} ${hour >= 12 ? "PM" : "AM"}`;
}

const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, "0")}:${i % 2 ? "30" : "00"}`);
const timeOptions = (current: string) => (TIMES.includes(current) || !current ? TIMES : [...TIMES, current].sort()).map((t) => ({ value: t, label: twelveHour(t) }));

/** Opening hours for the week: a switch and two times for each day, and one key to copy Monday to every day. */
export function HoursEditor({ value, onChange, className }: HoursEditorProps) {
  const id = useId();
  const set = (index: number, patch: Partial<DayHours>) => onChange(value.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  const first = value[0];
  return (
    <div className={cx("np-hours", className)}>
      <ul className="np-hours__list">
        {value.map((day, i) => (
          <li key={DAY_NAMES[i]} className="np-hours__row">
            <Switch label={DAY_NAMES[i]} checked={day.open} onCheckedChange={(open) => set(i, { open })} />
            {day.open ? (
              <span className="np-hours__times">
                <Select aria-label={`${DAY_NAMES[i]} opens`} id={`${id}-${i}-from`} options={timeOptions(day.from)} value={day.from} onValueChange={(from) => set(i, { from })} />
                <span aria-hidden="true">to</span>
                <Select aria-label={`${DAY_NAMES[i]} closes`} id={`${id}-${i}-to`} options={timeOptions(day.to)} value={day.to} onValueChange={(to) => set(i, { to })} />
              </span>
            ) : (
              <span className="np-hours__closed">Closed</span>
            )}
          </li>
        ))}
      </ul>
      {first ? (
        <Button variant="secondary" onClick={() => onChange(value.map(() => ({ ...first })))}>
          Copy Monday to all days
        </Button>
      ) : null}
    </div>
  );
}

export interface ImageUploadProps {
  label: string;
  /** Address of the current image. */
  value?: string | undefined;
  status?: "idle" | "uploading" | "error" | undefined;
  /** 0 to 100 while uploading. */
  progress?: number | undefined;
  /** What went wrong and what to do, for example "The photo is over 5 MB. Choose a smaller one." */
  error?: string | undefined;
  onSelect: (file: File) => void;
  onRemove?: (() => void) | undefined;
  accept?: string | undefined;
  /** A wide banner or a square logo. */
  shape?: "square" | "banner" | undefined;
  className?: string | undefined;
}

/** Pick a photo, see it, watch it upload, and remove it. */
export function ImageUpload({ label, value, status = "idle", progress, error, onSelect, onRemove, accept = "image/jpeg,image/png,image/webp", shape = "square", className }: ImageUploadProps) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const uploading = status === "uploading";
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onSelect(file);
    e.target.value = "";
  };
  return (
    <div className={cx("np-upload", `np-upload--${shape}`, className)} data-status={status}>
      <p className="np-upload__label" id={`${id}-label`}>
        {label}
      </p>
      <div className="np-upload__frame">
        {value ? <img className="np-upload__img" src={value} alt={label} /> : <Store className="np-upload__empty" aria-hidden="true" />}
      </div>
      <input ref={input} type="file" accept={accept} className="np-sr-only" tabIndex={-1} aria-labelledby={`${id}-label`} onChange={pick} />
      {uploading ? <Progress label={`Uploading ${label}`} value={progress ?? null} showValue /> : null}
      {error ? (
        <p className="np-upload__error" role="alert">
          {error}
        </p>
      ) : null}
      <div className="np-upload__actions">
        <Button variant="secondary" disabled={uploading} onClick={() => input.current?.click()}>
          <ImageIcon aria-hidden="true" />
          {value ? "Change" : "Choose photo"}
        </Button>
        {value && onRemove ? (
          <IconButton label={`Remove ${label}`} disabled={uploading} onClick={onRemove}>
            <Trash aria-hidden="true" />
          </IconButton>
        ) : null}
      </div>
    </div>
  );
}

export type LedgerKind = "earning" | "payout" | "fee" | "refund";

export interface LedgerRowProps {
  kind: LedgerKind;
  /** For example "Order NP-1042". */
  title: string;
  /** Already formatted, for example "9 Dec". */
  date: string;
  /** A line under the title, such as "After 10% commission". */
  note?: string | undefined;
  /** Always positive. The kind says whether money came in or went out. */
  amount: number;
  className?: string | undefined;
}

const LEDGER_LABEL: Record<LedgerKind, string> = { earning: "Earned", payout: "Paid out", fee: "Fee", refund: "Refunded" };

/** One line of the money list: what happened, when, and the amount with its sign. */
export function LedgerRow({ kind, title, date, note, amount, className }: LedgerRowProps) {
  const incoming = kind === "earning";
  return (
    <div className={cx("np-ledger", `np-ledger--${kind}`, className)}>
      <div className="np-ledger__text">
        <span className="np-ledger__title">{title}</span>
        <span className="np-ledger__meta">
          {LEDGER_LABEL[kind]}, {date}
          {note ? `. ${note}` : ""}
        </span>
      </div>
      <span className="np-ledger__amount">
        <span className="np-sr-only">{incoming ? "Plus " : "Minus "}</span>
        <span aria-hidden="true">{incoming ? "+" : "−"}</span>
        {formatPrice(amount)}
      </span>
    </div>
  );
}

export type NavRowProps<T extends ElementType = "a"> = {
  /** The element or router link that does the navigating. Default a. */
  as?: T;
  icon?: ReactNode;
  title: string;
  description?: string | undefined;
  /** A count, such as unread messages. Hidden at 0. */
  count?: number | undefined;
  countLabel?: string | undefined;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "title">;

/** One tappable row of a menu list, such as the rows on More: icon, title, a line under it, and a chevron. */
export function NavRow<T extends ElementType = "a">({ as, icon, title, description, count, countLabel, className, ...rest }: NavRowProps<T>) {
  const Tag: ElementType = as ?? "a";
  return (
    <Tag {...rest} className={cx("np-navrow", "np-ring", className)}>
      {icon ? <span className="np-navrow__icon">{icon}</span> : null}
      <span className="np-navrow__text">
        <span className="np-navrow__title">{title}</span>
        {description ? <span className="np-navrow__description">{description}</span> : null}
      </span>
      {count !== undefined && count > 0 ? <Badge count={count} label={countLabel} /> : null}
      <ChevronRight className="np-navrow__chevron" aria-hidden="true" />
    </Tag>
  );
}

export interface VendorPlantRowProps {
  name: string;
  /** Address of the cover photo. */
  photoUrl?: string | undefined;
  /** For example "Indoor plants". */
  categoryName?: string | undefined;
  /** PKR, in whole rupees. */
  price: number;
  salePrice?: number | undefined;
  stock: number;
  /** At or below this many the row says Low stock. Default 5. */
  lowStockAt?: number | undefined;
  available: boolean;
  /** Shown as a badge, for example "Popular". */
  badge?: string | undefined;
  /** True while a change is being saved. */
  busy?: boolean | undefined;
  onStockChange: (stock: number) => void;
  onAvailableChange: (available: boolean) => void;
  /** Where tapping the name goes, such as the edit page. */
  href?: string | undefined;
  /** Router link for the name, if the app has one. */
  linkAs?: ElementType | undefined;
  className?: string | undefined;
}

/** One plant in the nursery's list: photo, name, price, a stock stepper and an Available switch, so the two daily jobs take one tap. */
export function VendorPlantRow({ name, photoUrl, categoryName, price, salePrice, stock, lowStockAt = 5, available, badge, busy = false, onStockChange, onAvailableChange, href, linkAs, className }: VendorPlantRowProps) {
  const soldOut = stock <= 0;
  const low = !soldOut && stock <= lowStockAt;
  const Link: ElementType = linkAs ?? "a";
  return (
    <article className={cx("np-vplant", !available && "np-vplant--off", className)} aria-busy={busy || undefined}>
      <div className="np-vplant__photo">{photoUrl ? <img src={photoUrl} alt="" /> : <Store aria-hidden="true" />}</div>
      <div className="np-vplant__main">
        <h3 className="np-vplant__name">
          {href ? (
            <Link className="np-vplant__link np-ring" {...(linkAs ? { to: href } : { href })}>
              {name}
            </Link>
          ) : (
            name
          )}
        </h3>
        <p className="np-vplant__meta">
          {categoryName ? `${categoryName}. ` : ""}
          <Price amount={salePrice ?? price} {...(salePrice !== undefined && salePrice < price ? { original: price } : {})} />
        </p>
        <div className="np-vplant__flags">
          {soldOut ? <StatusLabel tone="danger">Sold out</StatusLabel> : null}
          {low ? <StatusLabel tone="warning">Low stock</StatusLabel> : null}
          {badge ? <StatusLabel tone="neutral" icon={false}>{badge}</StatusLabel> : null}
        </div>
      </div>
      <div className="np-vplant__controls">
        <QuantityStepper label={`${name} stock`} value={stock} min={0} max={9999} onValueChange={onStockChange} />
        <Switch label="Available" checked={available} onCheckedChange={onAvailableChange} aria-label={`${name} available`} />
      </div>
    </article>
  );
}

export interface PhotoGridItem {
  id: string;
  url: string;
  /** Shown over the photo while it is on its way up. */
  uploading?: boolean | undefined;
}

export interface PhotoGridProps {
  label: string;
  /** One line under the label, for example "The first photo is the cover." */
  help?: string | undefined;
  photos: PhotoGridItem[];
  /** Called once with every file chosen or dropped together. */
  onAdd: (files: File[]) => void;
  onRemove: (id: string) => void;
  /** Gives the new order of ids after a photo is dragged, or Make cover is pressed. Leave out for a fixed order. */
  onReorder?: ((ids: string[]) => void) | undefined;
  /** How many photos fit. Default 8. */
  max?: number | undefined;
  accept?: string | undefined;
  error?: string | undefined;
  className?: string | undefined;
}

/** Several photos in a row that wraps: choose or drop many at once, the first is the cover, each can be removed. */
export function PhotoGrid({ label, help, photos, onAdd, onRemove, onReorder, max = 8, accept = "image/jpeg,image/png,image/webp", error, className }: PhotoGridProps) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [over, setOver] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const room = Math.max(0, max - photos.length);
  const move = (from: string, to: string) => {
    if (!onReorder || from === to) return;
    const ids = photos.map((photo) => photo.id).filter((photoId) => photoId !== from);
    ids.splice(ids.indexOf(to), 0, from);
    onReorder(ids);
  };
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []).filter((f) => accept.split(",").includes(f.type)).slice(0, room);
    if (files.length > 0) onAdd(files);
  };
  return (
    <div className={cx("np-photos", className)} data-state={error ? "error" : "ok"}>
      <p className="np-photos__label" id={`${id}-label`}>
        {label}
      </p>
      {help ? <p className="np-photos__help">{help}</p> : null}
      <div
        className="np-photos__area"
        data-over={over || undefined}
        onDragOver={(e: DragEvent<HTMLDivElement>) => {
          if (dragging) return;
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e: DragEvent<HTMLDivElement>) => {
          e.preventDefault();
          setOver(false);
          take(e.dataTransfer.files);
        }}
      >
        <input
          ref={input}
          type="file"
          multiple
          accept={accept}
          className="np-sr-only"
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
        <ul className="np-photos__list">
          {photos.map((photo, index) => (
            <li
              key={photo.id}
              className="np-photos__item"
              data-busy={photo.uploading || undefined}
              data-dragging={dragging === photo.id || undefined}
              draggable={onReorder ? true : undefined}
              onDragStart={(e: DragEvent<HTMLLIElement>) => {
                if (!onReorder) return;
                e.dataTransfer.setData("text/plain", photo.id);
                setDragging(photo.id);
              }}
              onDragEnd={() => setDragging(null)}
              onDragOver={(e: DragEvent<HTMLLIElement>) => {
                if (dragging) e.preventDefault();
              }}
              onDrop={(e: DragEvent<HTMLLIElement>) => {
                if (!dragging) return;
                e.preventDefault();
                e.stopPropagation();
                move(dragging, photo.id);
                setDragging(null);
              }}
            >
              <img className="np-photos__img" src={photo.url} alt="" draggable={false} />
              {index === 0 ? (
                <span className="np-photos__cover">Cover</span>
              ) : onReorder ? (
                <Button type="button" variant="secondary" className="np-photos__make-cover" onClick={() => move(photo.id, photos[0]!.id)}>
                  Make cover
                </Button>
              ) : null}
              <IconButton className="np-photos__remove" label={`Remove photo ${index + 1}`} onClick={() => onRemove(photo.id)}>
                <Trash aria-hidden="true" />
              </IconButton>
            </li>
          ))}
          {room > 0 ? (
            <li className="np-photos__item np-photos__item--add">
              <button type="button" className="np-photos__add np-ring" onClick={() => input.current?.click()}>
                <Plus aria-hidden="true" />
                <span>{photos.length === 0 ? "Add photos" : "Add more"}</span>
              </button>
            </li>
          ) : null}
        </ul>
      </div>
      {error ? (
        <p className="np-photos__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface FileDropProps {
  label: string;
  /** One line about what to add, for example "Clear photo or PDF of the front." */
  help?: string | undefined;
  /** The file that has been placed. */
  file?: File | null | undefined;
  /** What is wrong and how to fix it. Shown in red under the drop area. */
  error?: string | undefined;
  onSelect: (file: File) => void;
  onRemove?: (() => void) | undefined;
  accept?: string | undefined;
  className?: string | undefined;
}

const fileSize = (bytes: number): string => (bytes >= 1_000_000 ? `${(bytes / 1_000_000).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1000))} KB`);

/** A drop area for one document. Drop a file or press to choose one; a green tick shows when it is in place. */
export function FileDrop({ label, help, file, error, onSelect, onRemove, accept = "image/jpeg,image/png,image/webp,application/pdf", className }: FileDropProps) {
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const [over, setOver] = useState(false);
  const placed = Boolean(file) && !error;
  const pick = (e: ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    if (chosen) onSelect(chosen);
    e.target.value = "";
  };
  const drop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onSelect(dropped);
  };
  return (
    <div className={cx("np-drop", className)} data-state={error ? "error" : placed ? "placed" : "empty"}>
      <p className="np-drop__label" id={`${id}-label`}>
        {label}
      </p>
      <div
        className="np-drop__area"
        data-over={over || undefined}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={drop}
      >
        <input ref={input} type="file" accept={accept} className="np-sr-only" tabIndex={-1} aria-labelledby={`${id}-label`} onChange={pick} />
        {file ? (
          <div className="np-drop__file">
            <span className="np-drop__tick" aria-hidden="true">
              {placed ? <Check /> : <ImageIcon />}
            </span>
            <span className="np-drop__name">
              <span className="np-drop__filename">{file.name}</span>
              <span className="np-drop__meta">{placed ? `Added · ${fileSize(file.size)}` : fileSize(file.size)}</span>
            </span>
            <Button variant="secondary" onClick={() => input.current?.click()}>
              Change
            </Button>
            {onRemove ? (
              <IconButton label={`Remove ${label}`} onClick={onRemove}>
                <Trash aria-hidden="true" />
              </IconButton>
            ) : null}
          </div>
        ) : (
          <button type="button" className="np-drop__empty" onClick={() => input.current?.click()}>
            <Plus aria-hidden="true" />
            <span className="np-drop__prompt">Drop a file here or choose one</span>
            {help ? <span className="np-drop__meta">{help}</span> : null}
          </button>
        )}
      </div>
      {error ? (
        <p className="np-drop__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
