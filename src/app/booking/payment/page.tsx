"use client";

import Image from "@/components/Img";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FocusEvent, type FormEvent } from "react";
import { ButtonAction } from "@/components/Button";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { useBooking } from "@/components/booking/BookingProvider";
import { BackLink, boxClass, Checkbox, ChoiceCard, Field, SectionTitle, StepTitle, TextInput } from "@/components/booking/ui";
import {
  bookingReference,
  iso,
  STORAGE,
  savedBookings,
  summarise,
  type ConfirmedBooking,
  type PaymentMethod,
} from "@/lib/booking";
import { routes } from "@/lib/routes";
import { usd } from "@/lib/rooms";

const methods: { id: PaymentMethod; icon: string; title: string; sub: string }[] = [
  { id: "card", icon: "card", title: "Card", sub: "Visa, Mastercard, Amex" },
  { id: "apple-pay", icon: "phone", title: "Apple Pay", sub: "Pay on this device" },
  { id: "mobilepay", icon: "wallet", title: "MobilePay", sub: "Popular in Denmark" },
];

const cardBrand = (digits: string) =>
  /^3[47]/.test(digits) ? "Amex" : /^5[1-5]|^2[2-7]/.test(digits) ? "Mastercard" : /^4/.test(digits) ? "Visa" : "Card";

/** Booking step 4 — Payment (split from Figma "Booking 4 — Review & pay", 104:632). Nothing is charged: the prototype only records the booking in this browser. */
export default function PaymentPage() {
  const { booking } = useBooking();
  const router = useRouter();
  const s = summarise(booking);
  const [method, setMethod] = useState<PaymentMethod>("card");
  const [card, setCard] = useState({ number: "", expiry: "", cvc: "", name: "" });
  const [billingSame, setBillingSame] = useState(true);
  const [agreed, setAgreed] = useState(true);
  const [errors, setErrors] = useState<Partial<Record<keyof typeof card | "terms", string>>>({});
  const nameOnCard = card.name || `${booking.guest.firstName} ${booking.guest.lastName}`.trim();

  const [busy, setBusy] = useState(false);
  // Next keeps this page alive in the background after leaving it; clear the busy state so it is ready when you come back.
  useEffect(() => () => setBusy(false), []);

  // Card details are never saved, so warn before the tab is closed or reloaded with them typed in.
  const typed = !!(card.number || card.cvc || card.expiry);
  useEffect(() => {
    if (!typed || busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [typed, busy]);

  const check = () => {
    const e: typeof errors = {};
    const digits = card.number.replace(/\D/g, "");
    if (method === "card") {
      if (digits.length < 13 || digits.length > 19) e.number = "Please enter the full card number.";
      if (!/^(0[1-9]|1[0-2]) ?\/ ?\d{2}$/.test(card.expiry.trim())) e.expiry = "Use MM / YY.";
      if (!/^\d{3,4}$/.test(card.cvc.trim())) e.cvc = "3 or 4 digits.";
      if (!nameOnCard) e.name = "Please enter the name on the card.";
    }
    if (!agreed) e.terms = "Please agree to the booking terms to continue.";
    return e;
  };

  // Check a card field when you leave it, once something is typed.
  const checkField = (ev: FocusEvent<HTMLFormElement>) => {
    const t = ev.target as unknown as HTMLInputElement;
    const k = t.id?.replace(/^f-/, "") as keyof typeof errors;
    if (!t.id?.startsWith("f-") || !t.value?.trim()) return;
    const msg = check()[k];
    setErrors((e) => ({ ...e, [k]: msg }));
  };

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    const e = check();
    const digits = card.number.replace(/\D/g, "");
    setErrors(e);
    const first = Object.keys(e)[0];
    if (first) {
      document.getElementById(`f-${first}`)?.focus();
      return;
    }
    setBusy(true);
    // Only the last four digits are kept, never the card number.
    const confirmed: ConfirmedBooking = {
      ...booking,
      ref: bookingReference(booking.checkIn),
      bookedOn: iso(new Date()),
      payment: method === "card" ? { method, brand: cardBrand(digits), last4: digits.slice(-4) } : { method },
    };
    try {
      localStorage.setItem(STORAGE.bookings, JSON.stringify([confirmed, ...savedBookings()].slice(0, 20)));
      sessionStorage.setItem(STORAGE.last, confirmed.ref);
    } catch {}
    router.push(`${routes.booking.confirmed}?ref=${confirmed.ref}`);
  };

  const onDigits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);

  return (
    <>
      <form id="pay-form" noValidate onSubmit={submit} onBlur={checkField} className="flex min-w-0 flex-1 flex-col gap-[48px]">
        <div className="flex flex-col gap-[16px]">
          <BackLink href={routes.booking.review}>Back to review</BackLink>
          <StepTitle lead="Secure " accent="payment" />
          <p className="t-body-l text-text-secondary">Choose how you’d like to pay. {usd(s.total)} is charged when you confirm.</p>
        </div>

        <section className="flex flex-col gap-[20px]">
          <SectionTitle n="01">Payment method</SectionTitle>
          <div className="flex items-start gap-[12px]" role="radiogroup" aria-label="Payment method">
            {methods.map((m) => (
              <ChoiceCard key={m.id} name="method" icon={m.icon} title={m.title} sub={m.sub} selected={method === m.id} onSelect={() => setMethod(m.id)} />
            ))}
          </div>

          {method === "card" ? (
            <>
              <Field label="Card number" htmlFor="f-number" error={errors.number}>
                <div className={boxClass} aria-invalid={!!errors.number || undefined}>
                  <Image src="/icons/card-grey.svg" alt="" width={20} height={20} unoptimized />
                  <input
                    id="f-number"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    placeholder="1234 1234 1234 1234"
                    value={card.number}
                    onChange={(e) => setCard({ ...card, number: onDigits(e.target.value, 19).replace(/(.{4})(?=.)/g, "$1 ") })}
                    className="min-w-0 flex-1 bg-transparent py-[14px] outline-none placeholder:text-grey-400"
                  />
                  <span className="flex gap-[6px]" aria-hidden>
                    {["Visa", "MC", "Amex"].map((b) => (
                      <span key={b} className="rounded-[3px] border border-line px-[6px] py-[3px] t-label text-text-secondary">{b}</span>
                    ))}
                  </span>
                </div>
              </Field>
              <div className="flex items-start gap-[16px]">
                <Field label="Expiry date" htmlFor="f-expiry" error={errors.expiry} className="flex-1">
                  <TextInput
                    id="f-expiry"
                    inputMode="numeric"
                    autoComplete="cc-exp"
                    placeholder="MM / YY"
                    value={card.expiry}
                    invalid={!!errors.expiry}
                    onChange={(e) => {
                      const d = onDigits(e.target.value, 4);
                      setCard({ ...card, expiry: d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d });
                    }}
                  />
                </Field>
                <Field label="Security code" htmlFor="f-cvc" error={errors.cvc} className="flex-1">
                  <div className={boxClass} aria-invalid={!!errors.cvc || undefined}>
                    <input
                      id="f-cvc"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      placeholder="•••"
                      value={card.cvc}
                      onChange={(e) => setCard({ ...card, cvc: onDigits(e.target.value, 4) })}
                      className="min-w-0 flex-1 bg-transparent py-[14px] outline-none placeholder:text-grey-400"
                    />
                    <Image src="/icons/info-grey.svg" alt="" width={18} height={18} unoptimized title="The 3 digits on the back of your card (4 on the front for Amex)" />
                  </div>
                </Field>
                <Field label="Name on card" htmlFor="f-name" error={errors.name} className="flex-1">
                  <TextInput id="f-name" autoComplete="cc-name" value={nameOnCard} invalid={!!errors.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
                </Field>
              </div>
              <Checkbox checked={billingSame} onChange={setBillingSame} label="Billing address is the same as the main guest’s" />
            </>
          ) : (
            <p className="t-body-s text-text-secondary">
              You’ll confirm the payment with {method === "apple-pay" ? "Apple Pay on this device" : "the MobilePay app on your phone"} after you press Confirm.
            </p>
          )}
        </section>

        <div className="flex flex-col gap-[8px]">
          <span id="f-terms" tabIndex={-1} className="outline-none">
            <Checkbox
              checked={agreed}
              onChange={setAgreed}
              label={
                <>
                  I agree to the <Link href={`${routes.legal}#terms`} className="link-underline">booking terms</Link> and{" "}
                  <Link href={`${routes.legal}#privacy`} className="link-underline">privacy policy</Link>
                </>
              }
            />
          </span>
          {errors.terms && <p className="t-caption text-[#b3261e]" role="alert">{errors.terms}</p>}
        </div>

      </form>

      <aside className="sticky top-[24px] flex max-h-[calc(100svh-152px)] w-[clamp(320px,27.8vw,400px)] shrink-0 flex-col">
        <BookingSummary
          booking={booking}
          action={
            <div className="flex flex-col gap-[12px]">
              <ButtonAction type="submit" form="pay-form" disabled={busy} aria-busy={busy} className="w-full whitespace-pre disabled:opacity-70">
                {busy ? "Confirming payment…" : `Confirm and pay  ${usd(s.total)}`}
              </ButtonAction>
              <p className="flex items-start gap-[8px] t-caption text-text-secondary">
                <Image src="/icons/shield.svg" alt="" width={16} height={16} unoptimized className="mt-[2px] shrink-0" />
                Payments are encrypted and processed securely. We never store your full card number.
              </p>
            </div>
          }
        />
      </aside>
    </>
  );
}
