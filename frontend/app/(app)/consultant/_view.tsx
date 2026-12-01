"use client";

import { Bot, CalendarCheck, CalendarDays, CalendarX, Globe, Siren } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { invalid } from "@/components/auth/AuthForm";
import { useAuth } from "@/components/auth/AuthProvider";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { type AlertItem, api, ApiError, type ConsultantBooking, type Hospital } from "@/lib/api";
import { formatDateTimeVN, formatVnd } from "@/lib/format";
import { consultantAccess, loginHref } from "@/lib/nav";
import { useApi } from "@/lib/useApi";
import { cn } from "@/lib/utils";

import { AlertsPanel } from "./_alerts";

const STATUS_ITEMS = { all: "Tất cả", booked: "Đã đặt", cancelled: "Đã hủy" };

export function ConsultantView() {
  const { user, loading, error: authError, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const access = consultantAccess({ loading, user, error: authError });
  const isConsultant = access === "ok";

  const qs = new URLSearchParams(["hospital", "status", "date"].flatMap((k) => (params.get(k) ? [[k, params.get(k)!]] : []))).toString();
  const bookings = useApi<ConsultantBooking[]>(isConsultant ? `/consultant/bookings?${qs}` : null);
  const hospitals = useApi<Hospital[]>(isConsultant ? "/hospitals" : null);
  // Cảnh báo chưa xử lý tải ở đây để số trên đầu tab luôn đúng, kể cả khi đang ở tab lịch hẹn
  const openAlerts = useApi<AlertItem[]>(isConsultant ? "/consultant/alerts?status=open" : null);
  const tab = params.get("tab") === "alerts" ? "alerts" : "bookings";
  const alertStatus = params.get("alert_status") === "resolved" ? "resolved" : "open";
  const [target, setTarget] = useState<ConsultantBooking | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useEffect(() => {
    // Review Focus 2: phiên hết hạn hoặc bị từ chối (cookie còn nhưng /auth/me trả 401)
    if (access === "login" || bookings.error?.status === 401 || openAlerts.error?.status === 401) router.replace(loginHref());
  }, [access, bookings.error, openAlerts.error, router]);

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  async function cancel() {
    if (!target || !bookings.data) return;
    setPending(true);
    setCancelError(null);
    try {
      const updated = await api<ConsultantBooking>(`/consultant/bookings/${target.id}/cancel`, { method: "POST" });
      bookings.mutate(bookings.data.map((b) => (b.id === updated.id ? updated : b)));
      setTarget(null);
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra");
      if (err.status === 401) {
        setTarget(null); // trang được giữ lại khi về đăng nhập: quay về không còn hộp hủy đang mở
        return router.replace(loginHref());
      }
      setCancelError(err.message);
    } finally {
      setPending(false);
    }
  }

  if (access === "wait" || access === "login") return <PageSkeleton />;
  if (access === "retry") return <ErrorState message={authError!.message} onRetry={refresh} />; // Review Focus 1
  if (access === "forbidden") return <EmptyState message="Trang này chỉ dành cho tư vấn viên." />;

  const hospitalItems = { all: "Tất cả", ...Object.fromEntries((hospitals.data ?? []).map((h) => [h.code, h.name])) };
  const e = bookings.error;
  // 422 khi ngày lọc quá xa: lỗi hiện ngay dưới ô ngày, bảng không hiện dữ liệu của bộ lọc cũ
  const dateError = e?.status === 422 ? e.fieldErrors.date : undefined;

  const list = bookings.data ?? [];
  const stats = [
    { label: "Lịch hẹn", value: list.length, icon: <CalendarDays aria-hidden="true" />, tone: "" },
    { label: "Đã đặt", value: list.filter((b) => b.status === "booked").length, icon: <CalendarCheck aria-hidden="true" />, tone: "mf-icon--teal" },
    { label: "Đã hủy", value: list.filter((b) => b.status === "cancelled").length, icon: <CalendarX aria-hidden="true" />, tone: "bg-muted text-muted-foreground" },
    { label: "Đặt qua trợ lý", value: list.filter((b) => b.channel === "assistant").length, icon: <Bot aria-hidden="true" />, tone: "" },
  ];
  const cancelButton = (b: ConsultantBooking) =>
    b.status === "booked" && (
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setCancelError(null);
          setTarget(b);
        }}
      >
        Hủy
      </Button>
    );
  const statusBadge = (b: ConsultantBooking) => (
    <Badge variant={b.status === "cancelled" ? "outline" : "success"}>{b.status === "cancelled" ? "Đã hủy" : "Đã đặt"}</Badge>
  );
  const channelBadge = (b: ConsultantBooking) =>
    b.channel === "assistant" ? (
      <Badge>
        <Bot aria-hidden="true" />
        Trợ lý
      </Badge>
    ) : (
      <Badge variant="secondary">
        <Globe aria-hidden="true" />
        Web
      </Badge>
    );

  return (
    <div className="space-y-6">
      <PageHeader title="Tư vấn viên" description="Xem, lọc và hủy lịch hẹn của khách ở các bệnh viện mô phỏng." />

      {/* số liệu theo bộ lọc đang chọn */}
      <section aria-label="Số liệu theo bộ lọc" className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
        {stats.map((st) => (
          <div key={st.label} className="mf-card flex items-center gap-4 p-5">
            <span className={cn("mf-icon size-11", st.tone)}>{st.icon}</span>
            <dl className="min-w-0">
              <dt className="text-sm text-muted-foreground">{st.label}</dt>
              <dd className="text-2xl font-semibold tracking-tight text-ink tabular-nums">{bookings.data ? st.value : "–"}</dd>
            </dl>
          </div>
        ))}
      </section>

      {/* tab đang chọn nằm trên URL (?tab=alerts): quay lại từ trang đọc hội thoại vẫn đúng tab */}
      <Tabs value={tab} onValueChange={(v) => setParam("tab", v === "alerts" ? "alerts" : null)}>
        <TabsList>
          <TabsTrigger value="bookings">
            <CalendarDays aria-hidden="true" />
            Lịch hẹn
          </TabsTrigger>
          <TabsTrigger value="alerts">
            <Siren aria-hidden="true" />
            Cảnh báo cờ đỏ
            {!!openAlerts.data?.length && (
              <span className="grid min-w-5 place-items-center rounded-full bg-destructive px-1.5 text-xs font-semibold text-white tabular-nums">
                <span className="sr-only">, chưa xử lý: </span>
                {openAlerts.data.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="alerts" className="pt-3">
          <AlertsPanel
            status={alertStatus}
            onStatus={(s) => setParam("alert_status", s === "resolved" ? "resolved" : null)}
            openAlerts={openAlerts}
            onUnauthorized={() => router.replace(loginHref())}
          />
        </TabsContent>
        <TabsContent value="bookings" className="space-y-4 pt-3">
          <div className="mf-card grid gap-4 p-5 sm:grid-cols-3">
            <div className="grid gap-1.5">
              <label htmlFor="c-hospital" className="text-sm font-medium">
                Bệnh viện
              </label>
              <Select value={params.get("hospital") ?? "all"} items={hospitalItems} onValueChange={(v) => setParam("hospital", v === "all" ? null : String(v))}>
                <SelectTrigger id="c-hospital" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(hospitalItems).map(([v, l]) => (
                    <SelectItem key={v} value={v}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="c-date" className="text-sm font-medium">
                Ngày khám
              </label>
              {/* không điều khiển: router.replace chạy như transition, ô ngày điều khiển bị trả về giá trị cũ khi đang gõ */}
              <Input
                id="c-date"
                type="date"
                defaultValue={params.get("date") ?? ""}
                onChange={(ev) => setParam("date", ev.currentTarget.value || null)}
                {...invalid("c-date", dateError)}
              />
              {dateError && (
                <p id="c-date-error" role="alert" className="text-sm text-destructive">
                  {dateError}
                </p>
              )}
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="c-status" className="text-sm font-medium">
                Trạng thái
              </label>
              <Select value={params.get("status") ?? "all"} items={STATUS_ITEMS} onValueChange={(v) => setParam("status", v === "all" ? null : String(v))}>
                <SelectTrigger id="c-status" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(STATUS_ITEMS).map(([v, l]) => (
                    <SelectItem key={v} value={v}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {dateError ? null : e && e.status !== 401 ? (
            <ErrorState message={e.message} onRetry={e.status === 422 ? undefined : bookings.retry} />
          ) : !bookings.data ? (
            <PageSkeleton />
          ) : bookings.data.length === 0 ? (
            <EmptyState message="Không có lịch hẹn nào khớp bộ lọc." />
          ) : (
            <>
              {/* dưới xl: mỗi lịch hẹn một thẻ (bảng 8 cột không vừa, cột gói và bệnh viện bị bó) */}
              <ul className="grid gap-3 md:grid-cols-2 md:gap-4 xl:hidden">
                {bookings.data.map((b) => (
                  <li key={b.id} className="mf-card space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <span className="min-w-0">
                        <span className="block font-semibold text-ink">{b.customer_name}</span>
                        <span className="block text-sm text-muted-foreground">{b.customer_phone ?? "Chưa có SĐT"}</span>
                        <span className="block truncate text-sm text-muted-foreground">{b.customer_email}</span>
                      </span>
                      {statusBadge(b)}
                    </div>
                    <div className="space-y-1 rounded-2xl bg-surface p-3 text-sm">
                      <p className="font-medium text-ink tabular-nums">{formatDateTimeVN(b.start_at)}</p>
                      <p>{b.package_name}</p>
                      <p className="text-muted-foreground">{b.hospital_name}</p>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-2">
                        <span className="font-semibold text-ink tabular-nums">{formatVnd(b.price_snapshot_vnd)}</span>
                        {channelBadge(b)}
                      </span>
                      {cancelButton(b)}
                    </div>
                  </li>
                ))}
              </ul>
              {/* từ xl: bảng; relative để chữ sr-only (absolute) không thoát khung cuộn ngang */}
              <div className="mf-card relative hidden overflow-x-auto xl:block">
                <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                  <thead className="bg-surface text-muted-foreground">
                    <tr className="border-b">
                      {["Giờ khám", "Khách", "Gói", "Bệnh viện", "Giá", "Kênh", "Trạng thái", ""].map((h, i) => (
                        <th key={i} scope="col" className="px-4 py-3 font-medium whitespace-nowrap first:pl-5 last:pr-5">
                          {h || <span className="sr-only">Thao tác</span>}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.data.map((b) => (
                      <tr key={b.id} className="border-b align-top transition-colors last:border-0 hover:bg-surface/70">
                        <td className="py-3.5 pr-4 pl-5 font-medium whitespace-nowrap text-ink tabular-nums">{formatDateTimeVN(b.start_at)}</td>
                        <td className="px-4 py-3.5">
                          <span className="block font-medium text-ink">{b.customer_name}</span>
                          <span className="block text-muted-foreground">{b.customer_phone ?? "Chưa có SĐT"}</span>
                          <span className="block text-muted-foreground">{b.customer_email}</span>
                        </td>
                        <td className="px-4 py-3.5">{b.package_name}</td>
                        <td className="px-4 py-3.5">{b.hospital_name}</td>
                        <td className="px-4 py-3.5 font-medium whitespace-nowrap text-ink tabular-nums">{formatVnd(b.price_snapshot_vnd)}</td>
                        <td className="px-4 py-3.5">{channelBadge(b)}</td>
                        <td className="px-4 py-3.5">{statusBadge(b)}</td>
                        <td className="py-2.5 pr-5 pl-4 text-right">{cancelButton(b)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={target !== null} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Hủy lịch hẹn của khách?</DialogTitle>
            <DialogDescription>
              {target && `${target.customer_name}: ${target.package_name}, ${target.hospital_name}, ${formatDateTimeVN(target.start_at)}.`}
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
