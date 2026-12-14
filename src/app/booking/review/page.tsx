"use client";

import Image from "@/components/Img";
import { Button } from "@/components/Button";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { useBooking } from "@/components/booking/BookingProvider";
import { ReviewTable } from "@/components/booking/ReviewTable";
import { BackLink, SectionTitle, StepTitle } from "@/components/booking/ui";
import { fmtShort, summarise } from "@/lib/booking";
import { routes } from "@/lib/routes";
import { usd } from "@/lib/rooms";

/** Booking step 3 — Review (split from Figma "Booking 4 — Review & pay", 104:632). */
export default function ReviewPage() {
  const { booking } = useBooking();
  const s = summarise(booking);

  return (
    <>
      <div className="flex min-w-0 flex-1 flex-col gap-[48px]">
        <div className="flex flex-col gap-[16px]">
          <BackLink href={routes.booking.details}>Back to your details</BackLink>
          <StepTitle lead="Review your " accent="stay" />
          <p className="t-body-l text-text-secondary">Check everything looks right before you pay. You can still change anything here.</p>
        </div>

        <section className="flex flex-col gap-[20px]">
          <SectionTitle n="01">Your booking</SectionTitle>
          <ReviewTable booking={booking} editable />
        </section>

        <section className="flex flex-col gap-[20px]">
          <SectionTitle n="02">Cancellation & payment</SectionTitle>
          <ul className="flex flex-col gap-[14px] rounded-[8px] bg-surface-accent px-[24px] py-[20px]">
            <PolicyRow
              title={s.flexible ? "Free cancellation" : "Non-refundable rate"}
              text={
                s.flexible
                  ? `Until ${fmtShort(s.cancelBy)} ${s.cancelBy.slice(0, 4)}, 15:00. After that, the first night (${usd(s.firstNight)}) is charged.`
                  : "This rate saves 10% and can’t be cancelled or refunded."
              }
            />
            <PolicyRow
              title="When you pay"
              text={`${usd(s.total)} is charged when you confirm${s.flexible ? ", and refunded in full if you cancel in time." : "."}`}
            />
            <PolicyRow title="Extras" text="Treatments and dinner can be changed for free until 24 hours before." />
          </ul>
        </section>
      </div>

      <aside className="sticky top-[24px] flex max-h-[calc(100svh-152px)] w-[clamp(320px,27.8vw,400px)] shrink-0 flex-col">
        <BookingSummary booking={booking} action={<Button href={routes.booking.payment} className="w-full">Continue to payment</Button>} />
      </aside>
    </>
  );
}

function PolicyRow({ title, text }: { title: string; text: string }) {
  return (
    <li className="flex items-start gap-[12px]">
      <Image src="/icons/check-dark.svg" alt="" width={18} height={18} unoptimized />
      <div className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <p className="t-name text-text">{title}</p>
        <p className="t-body-s text-text-secondary">{text}</p>
      </div>
    </li>
  );
}
