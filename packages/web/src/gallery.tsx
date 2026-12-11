import { ChevronLeft, ChevronRight, Image as ImageIcon } from "lucide-react";
import { useState, type MouseEvent, type TouchEvent } from "react";
import { cx } from "./cx.js";

export interface GalleryItem {
  src: string;
  /** What the photo shows. Describe the plant, not the photo ("Monstera with split leaves"). */
  alt: string;
  /** A video plays with controls and never on its own. Default image. */
  type?: "image" | "video" | undefined;
  /** Smaller copies of the photo for small screens, in the usual srcset form. */
  srcSet?: string | undefined;
  /** A small copy for the row of small photos. Without it the small photos load the full photo. */
  thumbSrc?: string | undefined;
}

export interface GalleryProps {
  items: GalleryItem[];
  /** Names the gallery for screen readers, for example "Photos of Monstera Deliciosa". */
  label: string;
  /** How wide the photo shows at each screen size, so the browser picks the right copy from srcSet. */
  sizes?: string | undefined;
  /** Shown when there are no photos. */
  emptyLabel?: string | undefined;
  labels?: { previous?: string; next?: string; show?: (n: number, total: number) => string; showVideo?: (n: number, total: number) => string; video?: string } | undefined;
  className?: string | undefined;
}

const SWIPE = 40;

/** A large photo with a row of small ones to choose from. On a wide screen with a mouse, hovering the photo shows a magnified view beside it. Arrows and a swipe on the photo also move through them. The first photo loads at once; the rest wait until chosen. */
export function Gallery({ items, label, sizes, emptyLabel = "No photo yet", labels, className }: GalleryProps) {
  const [index, setIndex] = useState(0);
  const [touchX, setTouchX] = useState<number | null>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const text = {
    previous: "Previous photo",
    next: "Next photo",
    show: (n: number, total: number) => `Show photo ${n} of ${total}`,
    showVideo: (n: number, total: number) => `Show video ${n} of ${total}`,
    video: "Video",
    ...labels,
  };
  const total = items.length;
  if (total === 0) {
    return (
      <div className={cx("np-gallery", className)}>
        <div className="np-gallery__stage np-gallery__stage--empty">
          <ImageIcon aria-hidden="true" />
          <span>{emptyLabel}</span>
        </div>
      </div>
    );
  }
  const at = Math.min(index, total - 1);
  const item = items[at] as GalleryItem;
  const go = (to: number) => setIndex((to + total) % total);
  const onTouchEnd = (e: TouchEvent) => {
    const start = touchX;
    setTouchX(null);
    const end = e.changedTouches[0]?.clientX;
    if (start === null || end === undefined || total < 2) return;
    if (end - start > SWIPE) go(at - 1);
    else if (start - end > SWIPE) go(at + 1);
  };

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (item.type === "video" || (e.target as HTMLElement).closest("button")) {
      setZoom(null);
      return;
    }
    const box = e.currentTarget.getBoundingClientRect();
    setZoom({
      x: Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100)),
      y: Math.min(100, Math.max(0, ((e.clientY - box.top) / box.height) * 100)),
    });
  };

  return (
    <section aria-roledescription="carousel" aria-label={label} className={cx("np-gallery", className)}>
      <div className="np-gallery__stage" onMouseMove={onMove} onMouseLeave={() => setZoom(null)} onTouchStart={(e) => setTouchX(e.touches[0]?.clientX ?? null)} onTouchEnd={onTouchEnd}>
        {item.type === "video" ? (
          <video key={item.src} className="np-gallery__media" src={item.src} controls playsInline preload="metadata" aria-label={item.alt} />
        ) : (
          <img
            key={item.src}
            className="np-gallery__media"
            src={item.src}
            srcSet={item.srcSet}
            sizes={sizes}
            alt={item.alt}
            {...(at === 0 ? { loading: "eager" as const, fetchPriority: "high" as const } : { loading: "lazy" as const })}
            decoding="async"
          />
        )}
        {total > 1 ? (
          <>
            <button type="button" className="np-gallery__arrow np-gallery__arrow--previous np-ring" aria-label={text.previous} onClick={() => go(at - 1)}>
              <ChevronLeft aria-hidden="true" />
            </button>
            <button type="button" className="np-gallery__arrow np-gallery__arrow--next np-ring" aria-label={text.next} onClick={() => go(at + 1)}>
              <ChevronRight aria-hidden="true" />
            </button>
            <span className="np-gallery__count" aria-hidden="true">
              {at + 1} / {total}
            </span>
          </>
        ) : null}
        <span className="np-sr-only" role="status">
          {total > 1 ? `Photo ${at + 1} of ${total}` : ""}
        </span>
      </div>
      {zoom && item.type !== "video" ? (
        <div
          className="np-gallery__zoom"
          aria-hidden="true"
          style={{ backgroundImage: `url("${item.src}")`, backgroundPosition: `${zoom.x}% ${zoom.y}%` }}
        />
      ) : null}
      {total > 1 ? (
        <ul className="np-gallery__thumbs">
          {items.map((thumb, i) => (
            <li key={`${i}-${thumb.src}`} className="np-gallery__thumb-item">
              <button type="button" className="np-gallery__thumb np-ring" aria-label={thumb.type === "video" ? text.showVideo(i + 1, total) : text.show(i + 1, total)} aria-current={i === at ? "true" : undefined} onClick={() => setIndex(i)}>
                {thumb.type === "video" ? <span className="np-gallery__thumb-video">{text.video}</span> : <img src={thumb.thumbSrc ?? thumb.src} alt="" loading="lazy" decoding="async" />}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
