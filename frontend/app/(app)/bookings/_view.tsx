"use client";

import { CalendarPlus } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { usePageContext } from "@/components/assistant/usePageContext";
import { BookingCard } from "@/components/booking/BookingCard";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { api, ApiError, type Booking } from "@/lib/api";
import { formatDateTimeVN, isUpcoming, orderBookings } from "@/lib/format";
import { loginHref } from "@/lib/nav";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

export function BookingsView() {
  const router = useRouter();
  const newId = Number(useSearchParams().get("new"));
  usePageContext(makePageContext("bookings"));
  const { data, error, retry, mutate } = useApi<Booking[]>("/bookings");
  const [target, setTarget] = useState<Booking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    if (error?.status === 401) router.replace(loginHref()); // Review Focus 2
  }, [error, router]);

  async function cancel() {
    if (!target || !data) return;
    setPending(true);
    setCancelError(null);
    try {
      const updated = await api<Booking>(`/bookings/${target.id}/cancel`, { method: "POST" });
      mutate(data.map((b) => (b.id === updated.id ? updated : b)));
      setTarget(null);
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra");
      if (err.status === 401) {
        setTarget(null); // trang được giữ lại khi về đăng nhập: quay về không còn hộp hủy đang mở
        return router.replace(loginHref());
      }
      setCancelError(err.message); // 400 "Khung giờ đã qua", 409 đã hủy trước đó
    } finally {
      setPending(false);
    }
  }

  const ordered = data ? orderBookings(data) : [];
  const upcoming = ordered.filter((b) => isUpcoming(b));
  const past = ordered.filter((b) => !isUpcoming(b));
  const card = (b: Booking) => (
    <BookingCard
      key={b.id}
      booking={b}
      highlight={b.id === newId}
      onCancel={() => {
        setCancelError(null);
        setTarget(b);
      }}
    />
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lịch của tôi"
        description="Lịch hẹn sắp tới ở trên, kèm việc cần chuẩn bị trước giờ khám. Chỉ hủy được lịch chưa tới giờ khám."
        actions={
          data && data.length > 0 ? (
            <Link href="/packages" className={buttonVariants({ variant: "outline" })}>
              <CalendarPlus aria-hidden="true" />
              Đặt lịch mới
            </Link>
          ) : undefined
        }
      />
      {error ? (
        error.status === 401 ? <PageSkeleton /> : <ErrorState message={error.message} onRetry={retry} />
      ) : !data ? (
        <PageSkeleton />
      ) : data.length === 0 ? (
        <EmptyState message="Bạn chưa có lịch hẹn nào.">
          <Link href="/packages" className={buttonVariants()}>
            Chọn gói khám
          </Link>
        </EmptyState>
      ) : (
        <div className="space-y-6">
          {[
            { id: "upcoming-h", title: "Sắp tới", list: upcoming },
            { id: "past-h", title: "Đã qua hoặc đã hủy", list: past },
          ]
            .filter((g) => g.list.length > 0)
            .map((g) => (
              <section key={g.id} aria-labelledby={g.id} className="space-y-4">
                <h2 id={g.id} className="flex items-center gap-2 text-lg font-semibold text-ink">
                  {g.title}
                  <span className="rounded-full bg-muted px-2 py-0.5 text-sm font-medium text-muted-foreground">{g.list.length}</span>
                </h2>
                <div className="mf-stagger grid gap-4 xl:grid-cols-2 xl:gap-5">{g.list.map(card)}</div>
              </section>
            ))}
        </div>
      )}

      <Dialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hủy lịch hẹn này?</DialogTitle>
            <DialogDescription>
              {target && `${target.package_name}, ${target.hospital_name}, ${formatDateTimeVN(target.start_at)}. Hủy rồi thì khung giờ được trả lại cho người khác.`}
            </DialogDescription>
          </DialogHeader>
          {cancelError && (
            <p role="alert" className="text-base text-destructive">
              {cancelError}
            </p>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)}>
              Giữ lịch
            </Button>
            <Button variant="destructive" disabled={pending} onClick={cancel}>
              {pending ? "Đang hủy…" : "Hủy lịch"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
