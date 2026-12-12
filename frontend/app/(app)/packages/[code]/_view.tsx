"use client";

import { CalendarPlus, Check, ChevronDown, GitCompareArrows } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

import { usePageContext } from "@/components/assistant/usePageContext";
import { PackageIcon } from "@/components/catalog/PackageIcon";
import { Disclaimer } from "@/components/Disclaimer";
import { PageHeader } from "@/components/PageHeader";
import { ErrorState, PageSkeleton } from "@/components/PageState";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { PackageDetail } from "@/lib/api";
import { byCategory, CATEGORY_LABEL, TAG_LABEL } from "@/lib/constants";
import { formatAudience, formatVnd, prepLines } from "@/lib/format";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

// Chip dưới tiêu đề: loại gói nền nhạt, thông tin khác viền mảnh
const CHIP = "inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold";

export function PackageDetailView() {
  const { code } = useParams<{ code: string }>();
  usePageContext(makePageContext("package", { code }));
  const { data: pkg, error, retry } = useApi<PackageDetail>(`/packages/${encodeURIComponent(code)}`);
  const [prepOpen, setPrepOpen] = useState(true);

  if (error) return <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : retry} />;
  if (!pkg) return <PageSkeleton />;

  const prep = prepLines(pkg.items);
  const items = byCategory(pkg.items).flatMap(([category, list]) => list.map((i) => ({ ...i, category })));

  return (
    <div className="space-y-8">
      <PageHeader
        crumbs={[{ href: "/packages", label: "Gói khám" }]}
        title={pkg.name}
        description={
          <span className="flex flex-wrap gap-2 pt-1">
            {pkg.tags.map((t) => (
              <span key={t} className={cn(CHIP, "bg-brand-soft text-brand-deep")}>
                {TAG_LABEL[t] ?? t}
              </span>
            ))}
            <span className={cn(CHIP, "border border-line-strong text-ink")}>{formatAudience(pkg)}</span>
            <Link href={`/hospitals/${pkg.hospital_code}`} className={cn(CHIP, "border border-line-strong text-ink transition-colors hover:bg-surface")}>
              {pkg.hospital_name} · {pkg.city}
            </Link>
          </span>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="mf-stagger min-w-0 space-y-5">
          <section aria-labelledby="intro-h" className="mf-card flex flex-col gap-4 rounded-3xl p-6 sm:flex-row sm:items-start sm:p-7">
            <span className="mf-icon size-12 rounded-2xl [&_svg]:size-6">
              <PackageIcon tags={pkg.tags} />
            </span>
            <div className="min-w-0 space-y-2">
              <h2 id="intro-h" className="text-lg font-semibold text-ink">
                Giới thiệu gói <span className="text-sm font-normal text-muted-foreground">· Mã {pkg.code}</span>
              </h2>
              {pkg.description && <p className="max-w-prose text-base text-muted-foreground">{pkg.description}</p>}
            </div>
          </section>

          <section aria-labelledby="items-h" className="mf-card rounded-3xl p-6 sm:p-7">
            <h2 id="items-h" className="text-lg font-semibold text-ink">
              {pkg.items.length} hạng mục
            </h2>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {items.map((i) => (
                <li key={i.code} className="flex items-center gap-3 rounded-2xl bg-surface px-3.5 py-3">
                  <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-teal-soft text-teal-strong">
                    <Check className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-base text-ink">{i.name}</span>
                    <span className="block text-sm text-muted-foreground">{CATEGORY_LABEL[i.category] ?? i.category}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {prep.length > 0 && (
            <section className="mf-card rounded-3xl p-6 sm:p-7">
              <h2>
                <button
                  type="button"
                  aria-expanded={prepOpen}
                  aria-controls="prep-list"
                  onClick={() => setPrepOpen((o) => !o)}
                  className="flex min-h-11 w-full items-center justify-between gap-3 rounded-xl text-left text-lg font-semibold text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  Cần chuẩn bị trước khi khám
                  <ChevronDown
                    aria-hidden="true"
                    className={cn("size-5 shrink-0 transition-transform duration-(--dur-base) ease-(--ease-out)", prepOpen && "rotate-180")}
                  />
                </button>
              </h2>
              {prepOpen && (
                <ul id="prep-list" className="mf-open mt-3 grid gap-2.5 text-base">
                  {prep.map((line) => (
                    <li key={line} className="rounded-2xl bg-surface px-3.5 py-3">
                      {line}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>

        <aside
          aria-label="Đặt lịch gói này"
          className="mf-in order-first space-y-5 rounded-3xl bg-ink p-7 text-white [animation-delay:120ms] lg:sticky lg:top-24 lg:order-none"
        >
          <div>
            <p className="text-sm text-teal">Giá gói</p>
            <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">{formatVnd(pkg.price_vnd)}</p>
            <p className="mt-3 text-sm text-white/75">Lịch hẹn giữ đúng giá lúc bạn xác nhận. Giờ khám 07:00 đến 10:00, Thứ Hai đến Thứ Bảy.</p>
          </div>
          <div className="grid gap-2.5">
            <Link href={`/book/${pkg.code}`} className={buttonVariants({ size: "lg", className: "w-full bg-teal text-ink hover:bg-teal/90" })}>
              <CalendarPlus aria-hidden="true" />
              Đặt lịch gói này
            </Link>
            <Link
              href={`/packages?compare=${encodeURIComponent(pkg.code)}`}
              className={buttonVariants({ size: "lg", variant: "outline", className: "w-full border-white/25 bg-transparent text-white hover:bg-white/10 hover:text-white" })}
            >
              <GitCompareArrows aria-hidden="true" />
              Thêm vào so sánh
            </Link>
          </div>
          <Disclaimer />
        </aside>
      </div>
    </div>
  );
}
