"use client";

import { Building2, ChevronDown, Clock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PrepChecklist } from "@/components/booking/PrepChecklist";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { api, ApiError, type Booking, type ChecklistItem } from "@/lib/api";
import { datePartsVN, formatDateTimeVN, formatVnd } from "@/lib/format";
import { loginHref } from "@/lib/nav";
import { cn } from "@/lib/utils";

// hidePrep: trang đọc hội thoại của tư vấn viên (checklist theo lịch hẹn chỉ khách đặt lịch mới xem được)
export function BookingCard({ booking, onCancel, highlight, hidePrep }: {
  booking: Booking;
  onCancel?: () => void;
  highlight?: boolean;
  hidePrep?: boolean;
}) {
  const router = useRouter();
  const [prep, setPrep] = useState<{ open: boolean; items?: ChecklistItem[]; error?: string }>({ open: false });
  const cancelled = booking.status === "cancelled";
  const when = datePartsVN(booking.start_at);

  async function togglePrep() {
    if (prep.open) return setPrep((p) => ({ ...p, open: false }));
    setPrep((p) => ({ ...p, open: true, error: undefined }));
    if (prep.items) return;
    try {
      const items = await api<ChecklistItem[]>(`/bookings/${booking.id}/checklist`);
      setPrep({ open: true, items });
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        setPrep({ open: false }); // trang được giữ lại khi về đăng nhập: không kẹt "Đang tải…"
        return router.replace(loginHref());
      }
      setPrep({ open: true, error: e instanceof ApiError ? e.message : "Có lỗi xảy ra" });
    }
  }

  return (
    <article
      className={cn("mf-card flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:gap-5 sm:p-6", highlight && "border-brand ring-3 ring-brand/20")}
      aria-label={highlight ? "Lịch hẹn vừa đặt" : undefined}
    >
      {/* ô ngày: ngày và tháng lớn, thứ bên dưới */}
      <div
        aria-hidden="true"
        className={cn(
          "flex w-full shrink-0 items-center gap-3 rounded-2xl px-4 py-3 sm:w-24 sm:flex-col sm:justify-center sm:gap-0.5 sm:self-start sm:px-2 sm:py-4 sm:text-center",
          cancelled ? "bg-muted text-muted-foreground" : "bg-ink text-white",
        )}
      >
        <span className="text-2xl leading-none font-semibold tabular-nums sm:text-3xl">{when.day}</span>
        <span className="text-sm font-medium">Tháng {Number(when.month)}</span>
        <span className={cn("text-sm sm:text-xs", !cancelled && "text-teal")}>{when.weekday}</span>
      </div>

      <div className={cn("min-w-0 flex-1 space-y-3", cancelled && "opacity-70")}>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h3 className="min-w-0 text-lg leading-snug font-semibold text-ink">{booking.package_name}</h3>
          <div className="flex gap-1.5">
            {highlight && <Badge variant="solid">Vừa đặt</Badge>}
            <Badge variant={cancelled ? "outline" : "success"}>{cancelled ? "Đã hủy" : "Đã đặt"}</Badge>
          </div>
        </div>
        <div className="grid gap-1.5 text-base text-muted-foreground">
          <p className="flex items-center gap-2">
            <Building2 aria-hidden="true" className="size-4 shrink-0" />
            {booking.hospital_name}
          </p>
          <p className="flex items-start gap-2 tabular-nums">
            <Clock aria-hidden="true" className="mt-1 size-4 shrink-0" />
            <span>
              {formatDateTimeVN(booking.start_at)} · <span className="font-medium text-ink">{formatVnd(booking.price_snapshot_vnd)}</span>
            </span>
          </p>
        </div>
        {!cancelled && !(hidePrep && !onCancel) && (
          <div className="flex flex-wrap gap-2 pt-1">
            {!hidePrep && (
              <Button variant="outline" size="sm" aria-expanded={prep.open} onClick={togglePrep}>
                {prep.open ? "Ẩn chuẩn bị" : "Xem chuẩn bị"}
                <ChevronDown aria-hidden="true" className={cn("transition-transform", prep.open && "rotate-180")} />
              </Button>
            )}
            {onCancel && (
              <Button variant="ghost" size="sm" className="bg-danger-soft text-destructive hover:bg-danger-soft/70 hover:text-destructive" onClick={onCancel}>
                Hủy lịch
              </Button>
            )}
          </div>
        )}
        {prep.open && (
          <div className="mf-open rounded-2xl border bg-surface p-4">
            {prep.error ? (
              <p role="alert" className="text-base">
                {prep.error}
              </p>
            ) : prep.items ? (
              <PrepChecklist items={prep.items} />
            ) : (
              <p className="text-base text-muted-foreground">Đang tải…</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
