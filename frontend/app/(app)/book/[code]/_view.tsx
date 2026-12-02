"use client";

import { Building2, CalendarClock, Check, CircleAlert } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";

import { usePageContext } from "@/components/assistant/usePageContext";
import { BookingSummary } from "@/components/booking/BookingSummary";
import { SlotPicker } from "@/components/booking/SlotPicker";
import { Disclaimer } from "@/components/Disclaimer";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { ErrorState, PageSkeleton } from "@/components/PageState";
import { Button } from "@/components/ui/button";
import { api, ApiError, type Booking, type PackageDetail, type Slot } from "@/lib/api";
import { makePageContext } from "@/lib/assistant";
import { datePartsVN } from "@/lib/format";
import { loginHref } from "@/lib/nav";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

// "09:00 · Thứ Năm, 03/12": vừa một dòng trên thanh xác nhận của điện thoại
function shortWhen(iso: string) {
  const d = datePartsVN(iso);
  return `${d.time} · ${d.weekday}, ${d.day}/${d.month}`;
}

export function BookView() {
  const { code } = useParams<{ code: string }>();
  usePageContext(makePageContext("package", { code })); // đang đặt gói này: "gói này" là gói đang đặt
  const router = useRouter();
  const pkg = useApi<PackageDetail>(`/packages/${encodeURIComponent(code)}`);
  const slots = useApi<Slot[]>(`/packages/${encodeURIComponent(code)}/slots`);
  const [selected, setSelected] = useState<Slot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Danh sách giờ tải lại (sau 409) mà giờ đang chọn đã hết chỗ thì bỏ chọn
  const chosen = selected && slots.data?.some((s) => s.id === selected.id) ? selected : null;

  // cacheComponents giữ trang đã rời (Activity): đặt xong rồi quay lại thì không kẹt "Đang đặt lịch…" với giờ vừa đặt.
  // Không trả pending trước router.push: trong lúc chuyển trang vẫn phải khóa để không bấm đặt hai lần.
  useLayoutEffect(
    () => () => {
      setPending(false);
      setSelected(null);
      setError(null);
    },
    [],
  );

  useEffect(() => {
    if (pkg.error?.status === 401 || slots.error?.status === 401) router.replace(loginHref());
  }, [pkg.error, slots.error, router]);

  async function confirm() {
    if (!chosen) return;
    setPending(true);
    setError(null);
    try {
      const b = await api<Booking>("/bookings", { method: "POST", json: { package_code: code, slot_id: chosen.id } });
      router.push(`/bookings?new=${b.id}`);
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra");
      setPending(false); // cả khi về đăng nhập: trang được giữ lại, quay về không kẹt "Đang đặt lịch…"
      if (err.status === 401) return router.replace(loginHref()); // Review Focus 2
      if (err.status === 403) setError("Tài khoản tư vấn viên không đặt lịch được");
      else setError(err.message);
      if (err.status === 409) {
        setSelected(null); // Review Focus 3: giờ vừa bị người khác lấy hết chỗ
        slots.retry();
      }
    }
  }

  if (pkg.error) return <ErrorState message={pkg.error.message} onRetry={pkg.error.status === 404 ? undefined : pkg.retry} />;
  if (!pkg.data) return <PageSkeleton />;
  const p = pkg.data;
  const steps = [
    { label: "Chọn giờ khám", done: chosen !== null },
    { label: "Xác nhận đặt lịch", done: false },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[
          { href: "/packages", label: "Gói khám" },
          { href: `/packages/${p.code}`, label: p.name },
        ]}
        title="Đặt lịch khám"
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="font-medium text-ink">{p.name}</span>
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden="true" className="size-4 shrink-0" />
              {p.hospital_name}
            </span>
          </span>
        }
      />

      {/* các bước: chỉ để nhìn, không điều khiển gì */}
      <ol aria-label="Các bước đặt lịch" className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm">
        {steps.map((s, i) => {
          const current = !s.done && (i === 0 || steps[i - 1].done);
          return (
            <li key={s.label} className="flex items-center gap-3">
              {i > 0 && <span aria-hidden="true" className="h-px w-6 bg-line-strong sm:w-10" />}
              <span className={cn("flex items-center gap-2 font-medium", current || s.done ? "text-ink" : "text-muted-foreground")}>
                <span
                  aria-hidden="true"
                  className={cn(
                    "inline-grid size-7 place-items-center rounded-full text-xs font-semibold",
                    s.done ? "bg-teal-soft text-teal-strong" : current ? "bg-action text-white" : "bg-muted text-muted-foreground",
                  )}
                >
                  {s.done ? <Check className="size-3.5" /> : i + 1}
                </span>
                {s.label}
                {current && <span className="sr-only">(bước hiện tại)</span>}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <section aria-labelledby="slots-h" className="mf-card min-w-0 p-5 sm:p-6">
          <div className="mb-5 space-y-1">
            <SectionTitle id="slots-h" icon={<CalendarClock aria-hidden="true" />}>
              Chọn giờ khám
            </SectionTitle>
            <p className="text-sm text-muted-foreground">Các khung giờ còn chỗ trong 14 ngày tới, giờ Việt Nam.</p>
          </div>
          {slots.error ? (
            <ErrorState message={slots.error.message} onRetry={slots.retry} />
          ) : !slots.data ? (
            <PageSkeleton />
          ) : (
            <SlotPicker
              slots={slots.data}
              selectedId={chosen?.id}
              disabled={pending}
              onSelect={(s) => {
                setSelected(s);
                setError(null);
              }}
            />
          )}
          {/* điện thoại, máy tính bảng: thanh xác nhận dính đáy màn hình, khỏi cuộn qua cả danh sách giờ.
              Chừa bên phải đúng chỗ nút trợ lý nổi, để nút "Xác nhận" không nằm dưới nút trợ lý */}
          {(chosen || error) && (
            <div className="sticky bottom-3 z-30 mt-5 mr-[calc(var(--fab-size)+0.75rem)] space-y-2 rounded-3xl bg-card p-3 shadow-pop ring-1 ring-border lg:hidden">
              {error && <p className="px-1 text-sm text-destructive">{error}</p>}
              <div className="flex items-center justify-between gap-3">
                <p className="min-w-0 px-1 text-sm">
                  <span className="block text-muted-foreground">Giờ đã chọn</span>
                  <span className="block font-semibold text-ink tabular-nums">{chosen ? shortWhen(chosen.start_at) : "Chưa chọn"}</span>
                </p>
                <Button disabled={!chosen || pending} onClick={confirm}>
                  {pending ? "Đang đặt…" : "Xác nhận"}
                </Button>
              </div>
            </div>
          )}
        </section>
        <aside className="space-y-4 lg:sticky lg:top-24">
          {chosen ? (
            <BookingSummary hospitalName={p.hospital_name} packageName={p.name} startAt={chosen.start_at} priceVnd={p.price_vnd} />
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-line-strong bg-card/60 p-6 text-center">
              <span className="mf-icon size-11 rounded-2xl">
                <CalendarClock aria-hidden="true" />
              </span>
              <p className="text-base text-muted-foreground">Chọn một khung giờ để xem tóm tắt lịch hẹn.</p>
            </div>
          )}
          {error && (
            <p role="alert" className="flex gap-2.5 rounded-2xl bg-danger-soft px-4 py-3 text-base text-destructive">
              <CircleAlert aria-hidden="true" className="mt-1 size-4 shrink-0" />
              {error}
            </p>
          )}
          <Button size="lg" className="w-full" disabled={!chosen || pending} onClick={confirm}>
            {pending ? "Đang đặt lịch…" : "Xác nhận đặt lịch"}
          </Button>
          <Disclaimer />
        </aside>
      </div>
    </div>
  );
}
