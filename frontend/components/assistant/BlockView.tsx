import { BookOpen, Building2, Stethoscope, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { QuickConfirmCard } from "@/components/assistant/QuickConfirmCard";
import { UrgentAlert } from "@/components/assistant/UrgentAlert";
import { BookingCard } from "@/components/booking/BookingCard";
import { PrepChecklist } from "@/components/booking/PrepChecklist";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { CompareTable } from "@/components/catalog/CompareTable";
import { PackageCard } from "@/components/catalog/PackageCard";
import { Disclaimer } from "@/components/Disclaimer";
import { Button } from "@/components/ui/button";
import type { QuickCommand } from "@/lib/api";
import { type Block, isKnownBlock } from "@/lib/assistant";

// Một khối dữ liệu trong tin của trợ lý, render bằng chính các component của trang web (dữ liệu từ DB, không qua LLM).
// onQuick: nút bấm của luồng đặt khám nhanh gửi lệnh; không có (trang đọc hội thoại của tư vấn viên) thì chỉ hiện dữ liệu, không có nút.
// latest: khối thuộc tin Medi cuối (thẻ xác nhận chỉ hiện form đăng nhập khi đó).
export function BlockView({ block, busy, onQuick, onRestart, loggedIn, latest = true }: {
  block: Block;
  busy?: boolean;
  onQuick?: (cmd: QuickCommand) => void;
  onRestart?: () => void;
  loggedIn?: boolean;
  latest?: boolean;
}) {
  if (!isKnownBlock(block)) return null;
  switch (block.type) {
    case "packages": {
      const { quick } = block;
      const next = quick?.next_offset ?? null;
      const label = quick ? "Chọn gói này" : "Đặt gói này";
      const none = block.packages.length === 0;
      return (
        <div className="grid gap-3">
          {none && <Note>Không có gói nào phù hợp với điều kiện này.</Note>}
          {block.packages.map((p) => (
            <PackageCard
              key={p.code}
              pkg={p}
              compact
              action={onQuick ? { label, disabled: busy, onClick: () => onQuick({ action: "slots", package_code: p.code }) } : undefined}
            />
          ))}
          {onQuick && quick && next !== null && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => onQuick({ ...quick.search, action: "search", offset: next })}>
              Xem thêm
            </Button>
          )}
          {onQuick && quick && quick.total === 0 && (
            <div className="flex flex-wrap gap-2">
              {onRestart && (
                <Button variant="outline" size="sm" disabled={busy} onClick={onRestart}>
                  Đổi lựa chọn
                </Button>
              )}
              {quick.search.city && (
                <Button size="sm" disabled={busy} onClick={() => onQuick({ ...quick.search, city: null, offset: 0 })}>
                  Tìm ở mọi khu vực
                </Button>
              )}
            </div>
          )}
        </div>
      );
    }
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
    case "slots": {
      if (block.slots.length === 0) return <Note>Không còn khung giờ trống trong 14 ngày tới.</Note>;
      const nextFrom = block.quick?.next_from ?? null;
      return (
        <div className="grid gap-3 rounded-2xl border bg-card p-3">
          <SlotPicker
            compact
            slots={block.slots}
            disabled={!onQuick || busy}
            onSelect={(s) => onQuick?.({ action: "pick_slot", package_code: block.package_code, slot_id: s.id })}
          />
          {onQuick && nextFrom && (
            <Button variant="outline" size="sm" disabled={busy} onClick={() => onQuick({ action: "slots", package_code: block.package_code, date_from: nextFrom })}>
              Xem thêm ngày
            </Button>
          )}
        </div>
      );
    }
    case "quick_confirm":
      return <QuickConfirmCard block={block} loggedIn={loggedIn} busy={busy} onQuick={onQuick} latest={latest} />;
    case "quick_gate":
      if (!onQuick) return null;
      return (
        <Button variant="outline" size="sm" disabled={busy} onClick={() => onQuick({ action: "clear_emergency", retry: block.retry })}>
          Tôi đã được bác sĩ khám và ổn rồi
        </Button>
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
      return <BookingCard booking={block.booking} highlight hidePrep={!onQuick} />;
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
