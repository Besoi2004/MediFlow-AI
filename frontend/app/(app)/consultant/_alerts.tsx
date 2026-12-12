"use client";

import { MessagesSquare, Phone, Siren, Stethoscope } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { api, ApiError, type AlertItem } from "@/lib/api";
import { RULE_LABEL } from "@/lib/constants";
import { formatDateTimeVN } from "@/lib/format";
import { useApi } from "@/lib/useApi";

const STATUS_ITEMS = { open: "Chưa xử lý", resolved: "Đã xử lý" };

type Alerts = ReturnType<typeof useApi<AlertItem[]>>;

// Tab "Cảnh báo cờ đỏ": cảnh báo do trợ lý ghi khi khách kể dấu hiệu cấp cứu hoặc cần khám bác sĩ.
// openAlerts do trang cha tải (để đếm số chưa xử lý trên đầu tab); danh sách đã xử lý tải ở đây.
export function AlertsPanel({ status, onStatus, openAlerts, onUnauthorized }: {
  status: "open" | "resolved";
  onStatus(status: "open" | "resolved"): void;
  openAlerts: Alerts;
  onUnauthorized(): void;
}) {
  const resolved = useApi<AlertItem[]>(status === "resolved" ? "/consultant/alerts?status=resolved" : null);
  const list = status === "open" ? openAlerts : resolved;
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function resolve(a: AlertItem) {
    if (busyId !== null) return;
    setBusyId(a.id);
    setError(null);
    try {
      await api<AlertItem>(`/consultant/alerts/${a.id}/resolve`, { method: "POST" });
      openAlerts.mutate((openAlerts.data ?? []).filter((x) => x.id !== a.id));
    } catch (e) {
      const err = e instanceof ApiError ? e : new ApiError(0, "Có lỗi xảy ra");
      if (err.status === 401) return onUnauthorized();
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="mf-card grid gap-1.5 p-5 sm:max-w-xs">
        <label htmlFor="c-alert-status" className="text-sm font-medium">
          Trạng thái
        </label>
        <Select value={status} items={STATUS_ITEMS} onValueChange={(v) => onStatus(v === "resolved" ? "resolved" : "open")}>
          <SelectTrigger id="c-alert-status" className="w-full">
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

      {error && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}

      {list.error && list.error.status !== 401 ? (
        <ErrorState message={list.error.message} onRetry={list.retry} />
      ) : !list.data ? (
        <PageSkeleton />
      ) : list.data.length === 0 ? (
        <EmptyState message={status === "open" ? "Không có cảnh báo nào chưa xử lý." : "Chưa có cảnh báo nào đã xử lý."} />
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2 lg:gap-4">
          {list.data.map((a) => {
            const emergency = a.severity === "emergency";
            return (
              <li key={a.id} className="mf-card flex flex-col gap-4 p-5">
                <div className="flex items-start gap-3">
                  <span className={emergency ? "mf-icon bg-danger-soft text-destructive" : "mf-icon bg-warning-soft text-warning"}>
                    {emergency ? <Siren aria-hidden="true" /> : <Stethoscope aria-hidden="true" />}
                  </span>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={emergency ? "destructive" : "warning"} className={emergency ? "mf-pulse" : undefined}>{emergency ? "Cấp cứu" : "Cần khám bác sĩ"}</Badge>
                      <span className="text-sm text-muted-foreground tabular-nums">{formatDateTimeVN(a.created_at)}</span>
                    </div>
                    <p className="font-semibold text-ink">{RULE_LABEL[a.rule_id] ?? a.rule_id}</p>
                    <p className="text-sm text-muted-foreground">Cụm bị bắt: {a.matched_text}</p>
                  </div>
                </div>
                <div className="rounded-2xl bg-surface p-3 text-sm">
                  {a.customer_name ? (
                    <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-medium text-ink">{a.customer_name}</span>
                      {a.customer_phone && (
                        <a href={`tel:${a.customer_phone}`} className="mf-link inline-flex items-center gap-1 tabular-nums">
                          <Phone aria-hidden="true" className="size-3.5" />
                          {a.customer_phone}
                        </a>
                      )}
                    </p>
                  ) : (
                    <p className="text-muted-foreground">Khách chưa đăng nhập</p>
                  )}
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  <Link href={`/consultant/conversations/${a.conversation_id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
                    <MessagesSquare aria-hidden="true" />
                    Xem hội thoại
                  </Link>
                  {a.status === "open" && (
                    <Button size="sm" disabled={busyId !== null} onClick={() => resolve(a)}>
                      {busyId === a.id ? "Đang lưu…" : "Đã xử lý"}
                    </Button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
