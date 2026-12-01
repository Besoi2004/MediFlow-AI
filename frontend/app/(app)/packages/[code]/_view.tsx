"use client";

import { Building2, CalendarPlus, CircleCheck, ClipboardList, ListChecks, MapPin, Users } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { usePageContext } from "@/components/assistant/usePageContext";
import { CategoryIcon, PackageIcon } from "@/components/catalog/PackageIcon";
import { Disclaimer } from "@/components/Disclaimer";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { ErrorState, PageSkeleton } from "@/components/PageState";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { PackageDetail } from "@/lib/api";
import { byCategory, CATEGORY_LABEL, TAG_LABEL } from "@/lib/constants";
import { formatAudience, formatVnd, prepLines } from "@/lib/format";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

export function PackageDetailView() {
  const { code } = useParams<{ code: string }>();
  usePageContext(makePageContext("package", { code }));
  const { data: pkg, error, retry } = useApi<PackageDetail>(`/packages/${encodeURIComponent(code)}`);

  if (error) return <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : retry} />;
  if (!pkg) return <PageSkeleton />;

  const prep = prepLines(pkg.items);
  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[{ href: "/packages", label: "Gói khám" }]}
        title={pkg.name}
        description={
          <span className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="flex items-center gap-1.5">
              <Building2 aria-hidden="true" className="size-4 shrink-0" />
              <Link href={`/hospitals/${pkg.hospital_code}`} className="mf-link">
                {pkg.hospital_name}
              </Link>
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin aria-hidden="true" className="size-4 shrink-0" />
              {pkg.city}
            </span>
          </span>
        }
      />

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-6">
        <div className="min-w-0 space-y-6">
          <section aria-label="Giới thiệu gói" className="mf-card flex flex-col gap-4 p-6 sm:flex-row sm:items-start">
            <span className="mf-icon size-12 rounded-2xl [&_svg]:size-6">
              <PackageIcon tags={pkg.tags} />
            </span>
            <div className="min-w-0 space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {pkg.tags.map((t) => (
                  <Badge key={t}>{TAG_LABEL[t] ?? t}</Badge>
                ))}
                <Badge variant="outline">Mã {pkg.code}</Badge>
              </div>
              {pkg.description && <p className="max-w-prose text-base">{pkg.description}</p>}
            </div>
          </section>

          <section aria-labelledby="items-h" className="space-y-4">
            <SectionTitle id="items-h" icon={<ListChecks aria-hidden="true" />}>
              Hạng mục ({pkg.items.length})
            </SectionTitle>
            <div className="mf-card divide-y overflow-hidden">
              {byCategory(pkg.items).map(([category, items]) => (
                <div key={category} className="p-5 sm:p-6">
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <span className="mf-icon size-7 rounded-lg [&_svg]:size-3.5">
                      <CategoryIcon category={category} />
                    </span>
                    {CATEGORY_LABEL[category] ?? category}
                    <span className="font-normal text-muted-foreground">· {items.length}</span>
                  </h3>
                  <ul className="mt-3 grid gap-x-6 gap-y-2 text-base sm:grid-cols-2">
                    {items.map((i) => (
                      <li key={i.code} className="flex items-start gap-2">
                        <CircleCheck aria-hidden="true" className="mt-1 size-4 shrink-0 fill-teal-soft text-teal-strong" />
                        {i.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          {prep.length > 0 && (
            <section aria-labelledby="prep-h" className="space-y-4">
              <SectionTitle id="prep-h" icon={<ClipboardList aria-hidden="true" />}>
                Chuẩn bị trước khám
              </SectionTitle>
              <ul className="mf-card space-y-3 p-5 text-base sm:p-6">
                {prep.map((line) => (
                  <li key={line} className="flex gap-3">
                    <span aria-hidden="true" className="mt-2 size-2 shrink-0 rounded-full bg-teal" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <aside aria-label="Đặt lịch gói này" className="mf-card order-first space-y-5 p-6 lg:sticky lg:top-24 lg:order-none">
          <div>
            <p className="mf-eyebrow">Giá gói</p>
            <p className="mt-1 text-3xl font-semibold tracking-tight text-ink tabular-nums">{formatVnd(pkg.price_vnd)}</p>
          </div>
          <p className="flex items-start gap-2.5 rounded-2xl bg-surface p-3 text-base">
            <Users aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>Dành cho: {formatAudience(pkg)}</span>
          </p>
          <Link href={`/book/${pkg.code}`} className={buttonVariants({ size: "lg", className: "w-full" })}>
            <CalendarPlus aria-hidden="true" />
            Đặt lịch
          </Link>
          <Disclaimer />
        </aside>
      </div>
    </div>
  );
}
