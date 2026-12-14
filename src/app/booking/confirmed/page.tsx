"use client";

import Image from "@/components/Img";
import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import {
  addDays,
  chosenExtras,
  findBooking,
  fmtLong,
  fmtShort,
  rates,
  sampleConfirmed,
  STORAGE,
  summarise,
  type ConfirmedBooking,
} from "@/lib/booking";
import { routes } from "@/lib/routes";
import { usd } from "@/lib/rooms";

const paidWith = (b: ConfirmedBooking) =>
  b.payment.method === "card"
    ? `${b.payment.brand} ending ${b.payment.last4}`
    : b.payment.method === "apple-pay"
      ? "Apple Pay"
      : "MobilePay";

/** Figma "Booking 5 — Confirmed v2" (153:634): one centred card. Shows ?ref=…, else the last booking, else the Figma sample. */
export default function ConfirmedPage() {
  const [b, setB] = useState<ConfirmedBooking>(sampleConfirmed);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const ref = new URLSearchParams(window.location.search).get("ref") ?? sessionStorage.getItem(STORAGE.last);
    const found = ref ? findBooking(ref) : undefined;
    // Reads browser storage, so it can only run after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (found) setB(found);
  }, []);

  const s = summarise(b);
  const g = b.guest;
  const rate = rates.find((r) => r.id === b.rate)!;
  const extrasText = chosenExtras(b)
    .map(({ extra, choice }) => (extra.qty && (choice.qty ?? 1) > 1 ? `${extra.short} for ${choice.qty}` : extra.short))
    .join(" · ");

  const rows: [string, string][] = [
    ["Room", `${s.room.name} · ${rate.name}`],
    ["Dates", `${fmtShort(b.checkIn)} – ${fmtLong(b.checkOut)} · ${s.nights} ${s.nights === 1 ? "night" : "nights"}`],
    ["Guests", `${b.guests} ${b.guests === 1 ? "adult" : "adults"}`],
    ["Extras", extrasText],
    ["Paid", `${usd(s.total)} · ${paidWith(b)}`],
  ];

  const copyRef = async () => {
    try {
      await navigator.clipboard.writeText(b.ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    // Breaks out of the booking layout's padding so the blush background runs edge to edge.
    <div className="-mx-[48px] -mb-[120px] -mt-[48px] flex flex-1 flex-col items-center gap-[24px] bg-surface-accent px-[24px] pb-[120px] pt-[80px]">
      <article className="w-full max-w-[640px] overflow-hidden rounded-[12px] border border-line bg-surface shadow-[0_12px_40px_rgba(28,33,38,0.06)]">
        <div className="relative h-[200px] w-full">
          <Image src={s.room.image} alt={s.room.name} fill sizes="640px" className="object-cover" loading="eager" />
          <span className="absolute -bottom-[36px] left-1/2 flex size-[72px] -translate-x-1/2 items-center justify-center rounded-full bg-action ring-[6px] ring-surface">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path d="M5 12.5l4.5 4.5L19 7.5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
        </div>

        <div className="flex flex-col items-center gap-[28px] px-[48px] pb-[40px] pt-[60px] max-sm:px-[24px]">
          <div className="flex flex-col items-center gap-[12px] text-center">
            <p className="t-label text-text-accent">Booking confirmed</p>
            <h1 className="t-h3 text-text">
              See you <em className="text-text-accent">soon</em>, {g.firstName}
            </h1>
            <p className="max-w-[480px] t-body-s text-text-secondary">
              Thank you, {g.firstName}. Your stay is booked and paid. We’ve sent the confirmation and receipt to {g.email}.
            </p>
          </div>

          <div className="flex w-full items-center justify-between rounded-[8px] border border-dashed border-line-strong bg-surface-accent px-[24px] py-[18px]">
            <div className="flex flex-col gap-[4px]">
              <p className="t-label text-text-secondary">Booking reference</p>
              <p className="t-h4 text-text">{b.ref}</p>
            </div>
            <button
              type="button"
              onClick={copyRef}
              className="flex cursor-pointer items-center gap-[8px] rounded-full border border-text px-[16px] py-[10px] t-caption text-text hover:bg-surface"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M5 15V6a2 2 0 0 1 2-2h8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span aria-live="polite">{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>

          <dl className="w-full border-b border-line">
            {rows.map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-[24px] border-t border-line py-[14px]">
                <dt className="t-caption text-text-secondary">{k}</dt>
                <dd className={`text-right ${k === "Paid" ? "t-name" : "t-body-s"} text-text`}>{v}</dd>
              </div>
            ))}
          </dl>

          <Button href={routes.home} className="w-full">Back to home</Button>

          <div className="flex items-center gap-[24px] t-caption text-text">
            <button type="button" onClick={() => downloadIcs(b)} className="flex cursor-pointer items-center gap-[8px] hover:opacity-70">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <rect x="3.5" y="5" width="17" height="15" rx="2" stroke="currentColor" strokeWidth="1.6" />
                <path d="M3.5 10h17M8 3v4M16 3v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span className="link-underline">Add to calendar</span>
            </button>
            <button type="button" onClick={() => window.print()} className="flex cursor-pointer items-center gap-[8px] hover:opacity-70">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden>
                <path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19.5h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="link-underline">Download PDF</span>
            </button>
          </div>
        </div>
      </article>

      <p className="max-w-[640px] text-center t-caption text-text-secondary">
        {s.flexible ? `Free cancellation until ${fmtShort(s.cancelBy)}, 15:00.  ` : "This booking is non-refundable.  "}
        Need to change something? Call{" "}
        <a href="tel:+4549000000" className="text-text hover:opacity-70">+45 49 00 00 00</a>, 24 hours a day.
      </p>
    </div>
  );
}

function downloadIcs(b: ConfirmedBooking) {
  const d = (s: string) => s.replaceAll("-", "");
  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Marigold House//Booking//EN",
    "BEGIN:VEVENT",
    `UID:${b.ref}@marigoldhouse.dk`,
    `DTSTART;VALUE=DATE:${d(b.checkIn)}`,
    `DTEND;VALUE=DATE:${d(addDays(b.checkOut, 0))}`,
    `SUMMARY:Marigold House — ${summarise(b).room.name}`,
    `DESCRIPTION:Booking reference ${b.ref}`,
    "LOCATION:Marigold House\\, Helsingør",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = `marigold-${b.ref}.ics`;
  a.click();
  URL.revokeObjectURL(url);
}
