import { useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Badge } from "./badge.js";
import { cx } from "./cx.js";

/** True while the page is being scrolled down past the top, false when scrolling up or near the top (decision 27B). */
const REVEAL_EVENT = "np-reveal-header";

/** Brings a header that has slid away back into view, for example to show the cart count after a plant is added. Scrolling on hides it again as usual. */
export function revealHeader(): void {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(REVEAL_EVENT));
}

export function useHideOnScroll(enabled: boolean): boolean {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);
  useEffect(() => {
    if (!enabled) {
      setHidden(false);
      return;
    }
    const TOP = 80;
    const STEP = 8;
    last.current = window.scrollY;
    let frame = 0;
    const read = () => {
      frame = 0;
      const y = window.scrollY;
      if (y < TOP) setHidden(false);
      else if (y > last.current + STEP) setHidden(true);
      else if (y < last.current - STEP) setHidden(false);
      if (Math.abs(y - last.current) > STEP) last.current = y;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const onReveal = () => {
      setHidden(false);
      // Treat the spot where the page is now as the new starting point, so the next small scroll does not hide it at once.
      last.current = window.scrollY;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener(REVEAL_EVENT, onReveal);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener(REVEAL_EVENT, onReveal);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [enabled]);
  return hidden;
}

export interface TopStripLink {
  label: string;
  href: string;
  /** The site the person is on now. Marked for screen readers and shown bolder. */
  current?: boolean | undefined;
  /** A small icon before the words. */
  icon?: ReactNode;
}

export interface TopStripProps {
  links: TopStripLink[];
  /** A short line on the left, for example what the site is. Hidden on narrow screens. */
  message?: string | undefined;
  /** Name of the navigation, read out by screen readers. */
  label?: string | undefined;
  className?: string | undefined;
}

/** A thin strip above the header with links to the other Nursery Panda sites, such as selling or riding with us. */
export function TopStrip({ links, message, label = "Nursery Panda sites", className }: TopStripProps) {
  if (links.length === 0) return null;
  return (
    <nav aria-label={label} className={cx("np-topstrip", className)}>
      <div className="np-topstrip__inner">
        {message ? <p className="np-topstrip__message">{message}</p> : null}
        <ul className="np-topstrip__list">
          {links.map((link) => (
            <li key={link.href}>
              <a className="np-topstrip__link np-ring" href={link.href} {...(link.current ? { "aria-current": "page" as const } : {})}>
                {link.icon ? <span className="np-topstrip__icon" aria-hidden="true">{link.icon}</span> : null}
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

export interface HeaderProps {
  /** The logo, usually a link to the home page. */
  logo: ReactNode;
  /** The city picker, placed beside the logo (follow-up F2A). */
  city?: ReactNode;
  /** A SearchBar. It takes the middle of the top row on wide screens and a row of its own on phones. */
  search?: ReactNode;
  /** Sign in, cart and so on, on the right. */
  actions?: ReactNode;
  /** The category row under the bar (decision 35B). Usually a scrolling ChipGroup or a list of links. */
  categories?: ReactNode;
  categoriesLabel?: string | undefined;
  /** Slide away when scrolling down and return when scrolling up (decision 27B). */
  hideOnScroll?: boolean | undefined;
  className?: string | undefined;
}

/** The customer website header (decision 35B): logo, city, search and cart on top, categories underneath. */
export function Header({ logo, city, search, actions, categories, categoriesLabel = "Categories", hideOnScroll = true, className }: HeaderProps) {
  const hidden = useHideOnScroll(hideOnScroll);
  return (
    <header className={cx("np-header", className)} {...(hidden ? { "data-hidden": "" } : {})}>
      <div className="np-header__bar">
        <div className="np-header__logo">{logo}</div>
        {city ? <div className="np-header__city">{city}</div> : null}
        {search ? <div className="np-header__search">{search}</div> : null}
        {actions ? <div className="np-header__actions">{actions}</div> : null}
      </div>
      {categories ? (
        <nav aria-label={categoriesLabel} className="np-header__categories">
          {categories}
        </nav>
      ) : null}
    </header>
  );
}

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: FooterLink[];
}

export interface FooterProps {
  logo: ReactNode;
  /** One line under the logo. */
  tagline?: string | undefined;
  columns: FooterColumn[];
  /** The line at the very bottom, such as the copyright. */
  legal?: ReactNode;
  /** Icon links to the social pages, each with its own accessible name. */
  social?: ReactNode;
  className?: string | undefined;
}

/** The page footer: logo and tagline, link columns that each have a real heading, and a legal line. */
export function Footer({ logo, tagline, columns, legal, social, className }: FooterProps) {
  const id = useId();
  return (
    <footer className={cx("np-footer", className)}>
      <div className="np-footer__inner">
        <div className="np-footer__brand">
          {logo}
          {tagline ? <p className="np-footer__tagline">{tagline}</p> : null}
          {social ? <div className="np-footer__social">{social}</div> : null}
        </div>
        {columns.map((col, i) => (
          <nav key={col.title} aria-labelledby={`${id}-${i}`} className="np-footer__col">
            <h2 id={`${id}-${i}`} className="np-footer__title">
              {col.title}
            </h2>
            <ul className="np-footer__links">
              {col.links.map((l) => (
                <li key={l.href + l.label}>
                  <a className="np-footer__link np-ring" href={l.href}>
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      {legal ? <div className="np-footer__legal">{legal}</div> : null}
    </footer>
  );
}

export interface NavItem {
  id: string;
  label: string;
  href: string;
  /** An icon from the approved set. */
  icon: ReactNode;
  /** A count, such as new orders. Hidden at 0. */
  count?: number | undefined;
  /** What the count is, read out after the number, for example "new orders". */
  countLabel?: string | undefined;
}

export interface SidebarProps {
  items: NavItem[];
  /** The id of the page you are on. */
  current: string;
  /** Name for screen readers. */
  label?: string | undefined;
  /** Logo or name at the top of the side menu. Hidden on phones. */
  brand?: ReactNode;
  /** Account or sign out at the bottom of the side menu. Hidden on phones. */
  footer?: ReactNode;
  /** Icons only, for people who want more room. The labels stay for screen readers. */
  collapsed?: boolean | undefined;
  onSelect?: ((id: string, event: MouseEvent<HTMLAnchorElement>) => void) | undefined;
  className?: string | undefined;
}

/** The vendor and admin menu (decision 40C): a side menu on computers, a bar fixed to the bottom of the screen on phones. Keep to five items so the bar stays easy to hit. */
export function Sidebar({ items, current, label = "Main", brand, footer, collapsed = false, onSelect, className }: SidebarProps) {
  return (
    <nav aria-label={label} className={cx("np-sidebar", collapsed && "np-sidebar--collapsed", className)}>
      {brand ? <div className="np-sidebar__brand">{brand}</div> : null}
      <ul className="np-sidebar__list">
        {items.map((it) => (
          <li key={it.id} className="np-sidebar__item">
            <a
              className="np-sidebar__link np-ring"
              href={it.href}
              {...(it.id === current ? { "aria-current": "page" as const } : {})}
              onClick={onSelect ? (e) => onSelect(it.id, e) : undefined}
            >
              <span className="np-sidebar__icon">{it.icon}</span>
              <span className="np-sidebar__label">{it.label}</span>
              {it.count !== undefined && it.count > 0 ? (
                <span className="np-sidebar__count">
                  <Badge count={it.count} label={it.countLabel} />
                </span>
              ) : null}
            </a>
          </li>
        ))}
      </ul>
      {footer ? <div className="np-sidebar__footer">{footer}</div> : null}
    </nav>
  );
}

export interface PortalLayoutProps {
  /** A Sidebar. */
  sidebar: ReactNode;
  /** Optional bar across the top of the content, such as the account menu. */
  topbar?: ReactNode;
  children?: ReactNode;
  className?: string | undefined;
}

/** The frame for vendor and admin pages: the side menu on the left from 768 px wide, the content beside it, and room at the bottom on phones for the tab bar. */
export function PortalLayout({ sidebar, topbar, children, className }: PortalLayoutProps) {
  return (
    <div className={cx("np-portal", className)}>
      <div className="np-portal__side">{sidebar}</div>
      <div className="np-portal__main">
        {topbar ? <div className="np-portal__topbar">{topbar}</div> : null}
        <div className="np-portal__content">{children}</div>
      </div>
    </div>
  );
}

export interface PageHeaderProps {
  title: string;
  description?: string | undefined;
  /** Buttons on the right, such as Add plant. */
  actions?: ReactNode;
  headingLevel?: 1 | 2 | undefined;
  className?: string | undefined;
}

/** The title row at the top of a portal page, with the page's main actions. */
export function PageHeader({ title, description, actions, headingLevel = 1, className }: PageHeaderProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <div className={cx("np-page-header", className)}>
      <div className="np-page-header__text">
        <Heading className="np-page-header__title">{title}</Heading>
        {description ? <p className="np-page-header__description">{description}</p> : null}
      </div>
      {actions ? <div className="np-page-header__actions">{actions}</div> : null}
    </div>
  );
}
