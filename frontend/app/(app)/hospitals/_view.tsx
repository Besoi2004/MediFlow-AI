"use client";

import { useRouter, useSearchParams } from "next/navigation";

import { usePageContext } from "@/components/assistant/usePageContext";
import { HospitalCard } from "@/components/catalog/HospitalCard";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import type { Hospital } from "@/lib/api";
import { CITY_OPTIONS } from "@/lib/constants";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

const CITY_ITEMS = { all: "Tất cả", ...Object.fromEntries(CITY_OPTIONS.map((c) => [c, c])) };

export function HospitalsView() {
  const router = useRouter();
  const city = useSearchParams().get("city");
  usePageContext(makePageContext("hospitals"));
  const { data, error, retry } = useApi<Hospital[]>(city ? `/hospitals?city=${encodeURIComponent(city)}` : "/hospitals");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Bệnh viện"
        description="Các bệnh viện đa khoa mô phỏng trên MediFlow. Chọn một bệnh viện để xem địa chỉ và các gói khám."
        actions={
          <div role="group" aria-label="Lọc theo thành phố" className="flex flex-wrap gap-2">
            {Object.entries(CITY_ITEMS).map(([v, l]) => (
              <button
                key={v}
                type="button"
                aria-pressed={(city ?? "all") === v}
                onClick={() => router.replace(v === "all" ? "/hospitals" : `/hospitals?city=${encodeURIComponent(v)}`, { scroll: false })}
                className="h-11 rounded-full border border-line-strong bg-card px-4 text-sm font-semibold text-ink transition-[background-color,color,border-color,scale] duration-(--dur-fast) ease-(--ease-out) hover:bg-surface focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:scale-96 aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white motion-reduce:active:scale-100"
              >
                {l}
              </button>
            ))}
          </div>
        }
      />
      {error ? (
        <ErrorState message={error.message} onRetry={retry} />
      ) : !data ? (
        <PageSkeleton />
      ) : data.length === 0 ? (
        <EmptyState message="Chưa có bệnh viện nào ở tỉnh/thành này." />
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {data.length} bệnh viện
          </p>
          <div className="mf-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {data.map((h) => (
              <HospitalCard key={h.code} hospital={h} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
