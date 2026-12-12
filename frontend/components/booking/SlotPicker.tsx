import { CalendarDays } from "lucide-react";

import { EmptyState } from "@/components/PageState";
import type { Slot } from "@/lib/api";
import { formatDateTimeVN, formatDayVN, groupSlotsByDay } from "@/lib/format";
import { cn } from "@/lib/utils";

// Khung giờ còn chỗ, nhóm theo ngày giờ Việt Nam; mỗi giờ là một nút. disabled: đang gửi yêu cầu đặt lịch.
export function SlotPicker({
  slots,
  selectedId,
  disabled,
  compact,
  onSelect,
}: {
  slots: Slot[];
  selectedId?: number;
  disabled?: boolean;
  compact?: boolean; // khung chat của trợ lý: panel hẹp nên luôn 2 cột, ngày nằm trên giờ
  onSelect(slot: Slot): void;
}) {
  const days = groupSlotsByDay(slots);
  if (days.length === 0) return <EmptyState message="Chưa có khung giờ còn chỗ trong 14 ngày tới." />;
  return (
    <div className="mf-stagger divide-y">
      {days.map(({ day, slots: daySlots }) => (
        <fieldset key={day} className={cn("first:pt-0 last:pb-0", compact ? "py-3" : "py-5")} disabled={disabled}>
          <legend className="sr-only">{formatDayVN(day)}</legend>
          <div className={cn("grid gap-3", !compact && "xl:grid-cols-[13rem_minmax(0,1fr)] xl:items-center xl:gap-5")}>
            <p aria-hidden="true" className="flex items-center gap-2 text-sm font-semibold text-ink">
              <CalendarDays className="size-4 shrink-0 text-brand" />
              {formatDayVN(day)}
            </p>
            <div className={cn("grid grid-cols-2 gap-2", !compact && "sm:grid-cols-4")}>
              {daySlots.map((s) => {
                const on = s.id === selectedId;
                const few = s.remaining <= 2;
                return (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => onSelect(s)}
                    className={cn(
                      "flex min-h-14 cursor-pointer flex-col items-start justify-center rounded-2xl border border-line-strong bg-card px-4 py-2 text-left transition-[background-color,border-color,box-shadow,translate,scale] duration-(--dur-fast) ease-(--ease-out) hover:-translate-y-px hover:border-brand hover:shadow-card focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none active:translate-y-0 disabled:pointer-events-none disabled:opacity-50",
                      on && "mf-pop border-action bg-action text-white shadow-card hover:border-action",
                    )}
                  >
                    {/* "07:00 · Thứ Hai, ..." → chỉ lấy giờ */}
                    <span className="text-base font-semibold tabular-nums">{formatDateTimeVN(s.start_at).slice(0, 5)}</span>
                    <span className={cn("flex items-center gap-1.5 text-sm whitespace-nowrap", on ? "text-white/85" : "text-muted-foreground")}>
                      <span aria-hidden="true" className={cn("size-1.5 rounded-full", on ? "bg-white" : few ? "bg-warning" : "bg-teal")} />
                      còn {s.remaining} chỗ
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </fieldset>
      ))}
    </div>
  );
}
