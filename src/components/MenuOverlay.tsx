"use client";

import Image from "@/components/Img";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { routes } from "@/lib/routes";

const primary = [
  { label: "Rooms & Suites", href: routes.rooms },
  { label: "Wellness & Pool Club", href: routes.wellness },
  { label: "Dining", href: routes.dining },
  { label: "Meetings & Events", href: routes.meetings },
  { label: "Special offers", href: routes.offers },
  { label: "Our story", href: routes.ourStory },
];

const secondary = [
  { label: "Find my booking", href: routes.findBooking },
  { label: "Book a treatment", href: routes.wellness },
  { label: "See the menus", href: routes.dining },
  { label: "Contact", href: routes.contact },
];

/**
 * Figma "Menu overlay — Desktop 1440" (119:634).
 * Full-screen charcoal sheet: top bar (Close · M · Book now),
 * numbered serif links on the left, secondary links, 520px garden photo on the right.
 * The highlighted link (italic blush + arrow) follows hover/focus; Rooms & Suites by default.
 * Below 1024px wide the photo is dropped and the links stack in one scrolling column.
 */
export function MenuOverlay({ onClose }: { onClose: () => void }) {
  const [active, setActive] = useState(0);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Play the roll-up animation (0.5s in globals.css) before unmounting; instant with reduced motion.
  const close = useCallback(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return onClose();
    setClosing(true);
    window.setTimeout(onClose, 500);
  }, [onClose]);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [close]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Menu"
      data-state={closing ? "closing" : "open"}
      className="menu-sheet fixed inset-0 z-50 flex min-h-[640px] flex-col bg-surface-inverse max-lg:min-h-0"
    >
      {/* Top bar */}
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-line-on-dark pl-[48px] max-lg:h-[64px] max-lg:pl-[24px] max-sm:pl-[20px]">
        <div className="flex w-[520px] items-center max-lg:w-auto max-lg:flex-1">
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            className="flex cursor-pointer items-center gap-[10px] border border-on-dark px-[28px] py-[9px] t-nav text-on-dark hover:bg-white/10 max-lg:px-[16px]"
          >
            <Image src="/icons/close.svg" alt="" width={12} height={12} />
            Close
          </button>
        </div>
        <Link href={routes.home} onClick={close} aria-label="Marigold House — home" className="font-serif text-[52px] leading-[52px] text-on-dark max-lg:text-[44px] max-lg:leading-[44px]">
          M
        </Link>
        <div className="flex h-[76px] w-[520px] items-center justify-end gap-[44px] max-lg:h-[64px] max-lg:w-auto max-lg:flex-1">
          <Link
            href={routes.rooms}
            onClick={close}
            className="flex h-[76px] w-[248px] items-center justify-center bg-surface-accent t-nav text-text hover:bg-[#e9dfd9] max-lg:h-[64px] max-lg:w-[148px] max-sm:w-[112px]"
          >
            Book now
          </Link>
        </div>
      </div>

      {/* Body */}
      <div className="flex min-h-px flex-1 max-lg:overflow-y-auto">
        <div className="flex h-full min-w-px flex-1 flex-col justify-between pb-[40px] pl-[48px] pr-[64px] pt-[64px] max-lg:h-auto max-lg:gap-[48px] max-lg:px-[24px] max-lg:pt-[40px] max-sm:px-[20px] max-sm:pt-[28px]">
          <div className="flex w-full items-start gap-[96px] max-lg:flex-col max-lg:gap-[40px]">
            <nav aria-label="Main" className="flex min-w-px flex-1 flex-col gap-[6px] whitespace-nowrap max-sm:gap-[2px]">
              {primary.map((l, i) => {
                const on = i === active;
                return (
                  <Link
                    key={l.label}
                    href={l.href}
                    onClick={close}
                    onMouseEnter={() => setActive(i)}
                    onFocus={() => setActive(i)}
                    className="menu-rise flex items-baseline gap-[20px] max-sm:gap-[12px]"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <span className="t-label text-on-dark-muted">{String(i + 1).padStart(2, "0")}</span>
                    <span
                      className={`font-serif text-[64px] leading-[72px] tracking-[-1.5px] max-lg:text-[48px] max-lg:leading-[58px] max-sm:text-[34px] max-sm:leading-[44px] max-sm:tracking-[-0.5px] ${
                        on ? "italic text-accent-on-dark" : "text-on-dark"
                      }`}
                    >
                      {l.label}
                    </span>
                    {on && <span className="text-[28px] leading-[72px] text-accent-on-dark max-lg:leading-[58px] max-sm:text-[22px] max-sm:leading-[44px]">→</span>}
                  </Link>
                );
              })}
            </nav>

            <div className="menu-rise flex w-[200px] shrink-0 flex-col gap-[14px] pt-[12px] max-lg:w-auto max-lg:pt-0" style={{ "--i": primary.length } as CSSProperties}>
              <p className="t-label text-on-dark-muted">Plan your stay</p>
              {secondary.map((l) => (
                <Link key={l.label} href={l.href} onClick={close} className="t-body text-on-dark hover:opacity-70">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          <div
            className="menu-rise flex w-full items-start justify-between border-t border-line-on-dark pt-[24px] t-caption text-on-dark-muted max-lg:flex-col max-lg:gap-[8px]"
            style={{ "--i": primary.length + 1 } as CSSProperties}
          >
            <p>Strandvej 12, 3000 Helsingør</p>
            <a href="tel:+4549000000">+45 49 00 00 00</a>
            <a href="mailto:stay@marigoldhouse.dk">stay@marigoldhouse.dk</a>
            <p className="flex gap-[10px]">
              <a href="#">Instagram</a>
              <a href="#">Facebook</a>
            </p>
          </div>
        </div>

        <div className="relative h-full w-[520px] shrink-0 overflow-hidden max-lg:hidden">
          <Image src="/images/menu-garden-terrace.jpg" alt="A cat asleep on a garden terrace table" fill sizes="520px" className="menu-photo object-cover" />
        </div>
      </div>
    </div>
  );
}
