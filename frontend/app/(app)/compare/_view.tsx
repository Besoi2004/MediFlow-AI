"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";

import { usePageContext } from "@/components/assistant/usePageContext";
import { CompareTable } from "@/components/catalog/CompareTable";
import { Disclaimer } from "@/components/Disclaimer";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import { buttonVariants } from "@/components/ui/button";
import type { CompareData } from "@/lib/api";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

export function CompareView() {
  const codes = useSearchParams().get("codes");
  const [diffOnly, setDiffOnly] = useState(false);
  usePageContext(makePageContext("compare", { codes: codes?.split(",") ?? [] }));
  const { data, error, retry } = useApi<CompareData>(codes ? `/packages/compare?codes=${encodeURIComponent(codes)}` : null);
  const back = (
    <Link href="/packages" className="mf-link">
      Về trang Gói khám
    </Link>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        crumbs={[{ href: "/packages", label: "Gói khám" }]}
        title="So sánh gói khám"
        description="Mỗi hàng là một hạng mục, mỗi cột là một gói. Dấu tích là gói có hạng mục đó."
      />
      {!codes ? (
        <EmptyState message="Chọn 2–3 gói ở trang Gói khám để so sánh.">
          <Link href="/packages" className={buttonVariants()}>
            Về trang Gói khám
          </Link>
        </EmptyState>
      ) : error ? (
        <div className="space-y-3">
          {/* 400 (số gói sai), 404 (mã gói sai): không thử lại được, chỉ quay về chọn gói */}
          <ErrorState message={error.message} onRetry={error.status >= 500 || error.status === 0 ? retry : undefined} />
          <p className="text-base">{back}</p>
        </div>
      ) : !data ? (
        <PageSkeleton />
      ) : (
        <div className="space-y-4">
          <button
            type="button"
            role="switch"
            aria-checked={diffOnly}
            onClick={() => setDiffOnly((d) => !d)}
            className="group flex min-h-11 items-center gap-3 rounded-full text-base font-medium text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            <span aria-hidden="true" className="relative h-7 w-12 shrink-0 rounded-full bg-line-strong transition-colors duration-(--dur-base) group-aria-checked:bg-action">
              <span className="absolute top-1 left-1 size-5 rounded-full bg-white shadow-card transition-[translate] duration-(--dur-base) ease-(--ease-spring) group-aria-checked:translate-x-5" />
            </span>
            Chỉ hiện hạng mục khác nhau
          </button>
          <CompareTable data={data} diffOnly={diffOnly} />
          <Disclaimer />
        </div>
      )}
    </div>
  );
}
