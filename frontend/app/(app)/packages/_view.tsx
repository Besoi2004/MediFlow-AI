"use client";

import { SlidersHorizontal } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { usePageContext } from "@/components/assistant/usePageContext";
import { CompareBar } from "@/components/catalog/CompareBar";
import { PackageCard } from "@/components/catalog/PackageCard";
import { FILTER_KEYS, PackageFilters } from "@/components/catalog/PackageFilters";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import type { Hospital, PackageSummary } from "@/lib/api";
import { makePageContext } from "@/lib/assistant";
import { toggleCode } from "@/lib/format";
import { useApi } from "@/lib/useApi";

export function PackagesView() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  usePageContext(makePageContext("packages"));

  const filters = Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k)]));
  const query = new URLSearchParams(FILTER_KEYS.flatMap((k) => (params.get(k) ? [[k, params.get(k)!]] : [])));
  const compare = (params.get("compare") ?? "").split(",").filter(Boolean);
  const activeFilters = FILTER_KEYS.filter((k) => params.get(k)).length;

  const packages = useApi<PackageSummary[]>(`/packages?${query}`);
  const hospitals = useApi<Hospital[]>("/hospitals");

  function setParam(key: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.replace(`${pathname}?${next}`, { scroll: false });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Gói khám"
        description="Lọc gói khám định kỳ theo bệnh viện, tuổi, giới và mức giá. Chọn 2 đến 3 gói để so sánh hạng mục trên một bảng."
      />
      <div className="grid items-start gap-6 lg:grid-cols-[17.5rem_minmax(0,1fr)] lg:gap-6">
        <aside aria-labelledby="filters-h" className="mf-card p-5 lg:sticky lg:top-24">
          <h2 id="filters-h" className="mb-4 flex items-center gap-2 text-base font-semibold text-ink">
            <SlidersHorizontal aria-hidden="true" className="size-4 text-brand" />
            Bộ lọc
            {activeFilters > 0 && (
              <span className="ml-auto rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-deep">{activeFilters} đang chọn</span>
            )}
          </h2>
          <PackageFilters values={filters} hospitals={hospitals.data ?? []} onChange={setParam} />
        </aside>
        <div className="min-w-0 space-y-4">
          {packages.error ? (
            <ErrorState message={packages.error.message} onRetry={packages.retry} />
          ) : !packages.data ? (
            <PageSkeleton />
          ) : packages.data.length === 0 ? (
            <EmptyState message="Không có gói khám nào khớp bộ lọc. Bỏ bớt điều kiện để xem thêm gói." />
          ) : (
            <>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="text-base font-medium text-ink" aria-live="polite">
                  {packages.loading ? "Đang tải…" : `${packages.data.length} gói khám`}
                </p>
                <p className="text-sm text-muted-foreground">Chọn tối đa 3 gói để so sánh</p>
              </div>
              <div className="mf-stagger grid gap-4 md:grid-cols-2 lg:gap-5">
                {packages.data.map((p) => (
                  <PackageCard
                    key={p.code}
                    pkg={p}
                    compareSelected={compare.includes(p.code)}
                    onToggleCompare={() => setParam("compare", toggleCode(compare, p.code).join(",") || null)}
                  />
                ))}
              </div>
            </>
          )}
          <CompareBar codes={compare} onClear={() => setParam("compare", null)} />
        </div>
      </div>
    </div>
  );
}
