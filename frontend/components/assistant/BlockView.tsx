import { BookOpen, Building2, Stethoscope, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { UrgentAlert } from "@/components/assistant/UrgentAlert";
import { BookingCard } from "@/components/booking/BookingCard";
import { PrepChecklist } from "@/components/booking/PrepChecklist";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { CompareTable } from "@/components/catalog/CompareTable";
import { PackageCard } from "@/components/catalog/PackageCard";
import { Disclaimer } from "@/components/Disclaimer";
import { type Block, isKnownBlock, slotChoiceMessage } from "@/lib/assistant";

// Một khối dữ liệu trong tin của trợ lý, render bằng chính các component của trang web (dữ liệu từ DB, không qua LLM).
// onPickSlot: khách bấm một giờ thì gửi câu chọn giờ cho trợ lý; không có (trang đọc hội thoại) thì không chọn được.
export function BlockView({ block, onPickSlot, busy }: { block: Block; onPickSlot?: (text: string) => void; busy?: boolean }) {
  if (!isKnownBlock(block)) return null;
  switch (block.type) {
    case "packages":
      if (block.packages.length === 0) return <Note>Không có gói nào phù hợp với điều kiện này.</Note>;
      return (
        <div className="grid gap-3">
          {block.packages.map((p) => (
            <PackageCard key={p.code} pkg={p} compact />
          ))}
        </div>
      );
    case "package_details":
      return (
        <div className="grid gap-3">
          {block.packages.map((p) => (
            <div key={p.code} className="grid gap-2">
              <PackageCard pkg={p} compact />
              <p className="px-1 text-sm text-muted-foreground">
                Gồm {p.items.length} hạng mục: {p.items.map((i) => i.name).join(", ")}.
              </p>
            </div>
          ))}
        </div>
      );
    case "hospitals":
      return (
        <ul className="grid gap-2">
          {block.hospitals.map((h) => (
            <li key={h.code}>
              <Link
                href={`/hospitals/${h.code}`}
                className="flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 transition-colors hover:border-brand/40 hover:bg-brand-soft/40 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
              >
                <span className="mf-icon size-9 rounded-xl">
                  <Building2 aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-ink">{h.name}</span>
                  <span className="block text-sm text-muted-foreground">{h.city}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      );
    case "compare":
      return (
        <div className="grid gap-2">
          <div className="overflow-x-auto rounded-2xl border bg-card">
            <CompareTable data={block.data} />
          </div>
          <Link href={`/compare?codes=${block.data.packages.map((p) => p.code).join(",")}`} className="mf-link text-sm">
            Mở trang so sánh
          </Link>
        </div>
      );
    case "slots":
      if (block.slots.length === 0) return <Note>Không còn khung giờ trống trong 14 ngày tới.</Note>;
      return (
        <div className="rounded-2xl border bg-card p-3">
          <SlotPicker
            compact
            slots={block.slots}
            disabled={!onPickSlot || busy}
            onSelect={(s) => onPickSlot?.(slotChoiceMessage(block.package_code, s))}
          />
        </div>
      );
    case "checklist":
      return (
        <div className="rounded-2xl border bg-card p-4">
          <PrepChecklist items={block.items} />
        </div>
      );
    case "sources":
      return (
        <ul className="grid gap-1 text-sm text-muted-foreground">
          {block.items.map((s) => (
            <li key={`${s.source}-${s.title}`} className="flex gap-2">
              <BookOpen aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>Nguồn: {s.title}</span>
            </li>
          ))}
        </ul>
      );
    case "booked":
      return <BookingCard booking={block.booking} highlight hidePrep={!onPickSlot} />;
    case "error":
      return <p className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-destructive">{block.message}</p>;
    case "urgent":
      return <UrgentAlert message={block.message} />;
    case "see_doctor":
      return (
        <p className="flex gap-2.5 rounded-2xl border border-warning/30 bg-warning-soft px-4 py-3 text-sm text-warning">
          <Stethoscope aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          <span>{block.message}</span>
        </p>
      );
    case "disclaimer":
      return <Disclaimer />;
  }
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="flex gap-2 text-sm text-muted-foreground">
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  );
}
