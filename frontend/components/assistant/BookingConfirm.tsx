"use client";

import { CalendarCheck } from "lucide-react";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { InlineLogin } from "@/components/assistant/InlineLogin";
import { useAuth } from "@/components/auth/AuthProvider";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { Button } from "@/components/ui/button";
import type { PendingBooking } from "@/lib/api";

// Thẻ xác nhận đặt lịch của trợ lý: lịch chỉ được tạo khi khách bấm "Xác nhận đặt lịch".
// Chưa đăng nhập thì đăng nhập/đăng ký ngay trong thẻ. Quyết định theo người dùng hiện tại, không theo
// pending.login_required (giá trị đó chụp lúc tạo thẻ, không đổi sau khi khách đăng nhập).
export function BookingConfirm({ pending }: { pending: PendingBooking }) {
  const { confirm, busy } = useAssistant();
  const { user } = useAuth();
  return (
    <section aria-label="Xác nhận đặt lịch" className="grid gap-3 rounded-3xl border border-brand/40 bg-card p-4 shadow-card">
      <p className="flex items-center gap-2 font-semibold text-ink">
        <CalendarCheck aria-hidden="true" className="size-5 text-brand" />
        Xác nhận đặt lịch
      </p>
      <BookingSummary
        hospitalName={pending.hospital_name}
        packageName={`${pending.package_name} (${pending.package_code})`}
        startAt={pending.start_at}
        priceVnd={pending.price_vnd}
      />
      {!user ? (
        <InlineLogin title="Đăng nhập hoặc đăng ký để xác nhận đặt lịch" />
      ) : user.role !== "customer" ? (
        <p className="rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
          Tài khoản tư vấn viên không đặt lịch được. Hãy dùng tài khoản khách hàng.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" disabled={busy} onClick={() => confirm(false)}>
            Không đặt
          </Button>
          <Button disabled={busy} onClick={() => confirm(true)}>
            {busy ? "Đang gửi…" : "Xác nhận đặt lịch"}
          </Button>
        </div>
      )}
    </section>
  );
}
