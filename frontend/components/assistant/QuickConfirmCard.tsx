import { Building2, CalendarClock, MapPin, Users } from "lucide-react";

import { InlineLogin } from "@/components/assistant/InlineLogin";
import { Button } from "@/components/ui/button";
import type { QuickCommand } from "@/lib/api";
import type { Block } from "@/lib/assistant";
import { formatAudience, formatDateTimeVN, formatVnd } from "@/lib/format";

// Bước 3: thẻ xác nhận. Chỉ nút "Xác nhận đặt lịch" mới tạo lịch; chưa đăng nhập thì hiện form đăng nhập ngay dưới thẻ
// của tin Medi cuối (latest), để khung chat chỉ có một form đăng nhập.
export function QuickConfirmCard({ block, loggedIn, busy, onQuick, latest = true }: {
  block: Extract<Block, { type: "quick_confirm" }>;
  loggedIn?: boolean;
  busy?: boolean;
  onQuick?: (cmd: QuickCommand) => void; // không có (màn hình tư vấn viên): chỉ hiện dữ liệu, không nút, không form đăng nhập
  latest?: boolean;
}) {
  const { package: pkg, slot } = block;
  return (
    <div className="grid gap-3">
      <div className="mf-card grid gap-3 p-4">
        <div>
          <p className="text-xs text-muted-foreground">{pkg.code}</p>
          <h3 className="text-lg leading-snug font-semibold text-ink">{pkg.name}</h3>
        </div>
        <ul className="grid gap-1.5 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Building2 aria-hidden="true" className="size-4 shrink-0" />
            {pkg.hospital_name}
          </li>
          <li className="flex items-center gap-2">
            <MapPin aria-hidden="true" className="size-4 shrink-0" />
            {pkg.city}
          </li>
          <li className="flex items-center gap-2">
            <CalendarClock aria-hidden="true" className="size-4 shrink-0" />
            {formatDateTimeVN(slot.start_at)}
          </li>
          <li className="flex items-center gap-2">
            <Users aria-hidden="true" className="size-4 shrink-0" />
            {formatAudience(pkg)}
          </li>
        </ul>
        <p className="text-xl font-semibold text-ink tabular-nums">{formatVnd(pkg.price_vnd)}</p>
        {onQuick && loggedIn && (
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" size="sm" disabled={busy} onClick={() => onQuick({ action: "slots", package_code: pkg.code })}>
              Đổi giờ
            </Button>
            <Button size="sm" disabled={busy} onClick={() => onQuick({ action: "book", package_code: pkg.code, slot_id: slot.id })}>
              Xác nhận đặt lịch
            </Button>
          </div>
        )}
      </div>
      {onQuick && !loggedIn && latest && <InlineLogin title="Đăng nhập để Medi giữ chỗ cho bạn nè" />}
    </div>
  );
}
