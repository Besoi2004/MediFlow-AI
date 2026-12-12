"use client";

import { Building2, MapPin, Phone, Stethoscope } from "lucide-react";
import { useParams } from "next/navigation";

import { usePageContext } from "@/components/assistant/usePageContext";
import { PackageCard } from "@/components/catalog/PackageCard";
import { PageHeader, SectionTitle } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import type { HospitalDetail } from "@/lib/api";
import { makePageContext } from "@/lib/assistant";
import { useApi } from "@/lib/useApi";

export function HospitalDetailView() {
  const { code } = useParams<{ code: string }>();
  usePageContext(makePageContext("hospital", { code }));
  const { data: h, error, retry } = useApi<HospitalDetail>(`/hospitals/${encodeURIComponent(code)}`);

  if (error) return <ErrorState message={error.message} onRetry={error.status === 404 ? undefined : retry} />;
  if (!h) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <PageHeader crumbs={[{ href: "/hospitals", label: "Bệnh viện" }]} title={h.name} description={h.description} />

      <section aria-label="Thông tin bệnh viện" className="grid gap-3 sm:grid-cols-3 sm:gap-4 lg:gap-5">
        {[
          { icon: <Building2 aria-hidden="true" />, label: "Tỉnh/thành", value: h.city },
          { icon: <MapPin aria-hidden="true" />, label: "Địa chỉ", value: h.address },
          { icon: <Phone aria-hidden="true" />, label: "Điện thoại", value: h.phone },
        ].map((f) => (
          <div key={f.label} className="mf-card flex items-start gap-4 p-4 sm:p-5">
            <span className="mf-icon">{f.icon}</span>
            <dl className="min-w-0">
              <dt className="mf-eyebrow">{f.label}</dt>
              <dd className="mt-0.5 text-base font-medium text-ink tabular-nums">{f.value}</dd>
            </dl>
          </div>
        ))}
      </section>

      <section aria-labelledby="pk-h" className="space-y-4">
        <SectionTitle id="pk-h" icon={<Stethoscope aria-hidden="true" />}>
          Gói khám ({h.packages.length})
        </SectionTitle>
        {h.packages.length === 0 ? (
          <EmptyState message="Bệnh viện chưa có gói khám nào." />
        ) : (
          <div className="mf-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {h.packages.map((p) => (
              <PackageCard key={p.code} pkg={p} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
