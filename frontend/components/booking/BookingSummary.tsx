import { Building2, Clock, Stethoscope } from "lucide-react";

import { formatDateTimeVN, formatVnd } from "@/lib/format";

export function BookingSummary({ hospitalName, packageName, startAt, priceVnd }: {
  hospitalName: string;
  packageName: string;
  startAt: string;
  priceVnd: number;
}) {
  const rows = [
    { icon: <Stethoscope aria-hidden="true" />, label: "Gói khám", value: packageName },
    { icon: <Building2 aria-hidden="true" />, label: "Bệnh viện", value: hospitalName },
    { icon: <Clock aria-hidden="true" />, label: "Giờ khám", value: formatDateTimeVN(startAt) },
  ];
  return (
    <div className="mf-card p-5">
      <h2 className="text-base font-semibold text-ink">Tóm tắt lịch hẹn</h2>
      <dl className="mt-4 grid gap-4 text-base">
        {rows.map((r) => (
          <div key={r.label} className="relative min-h-9 pl-12">
            <dt className="text-sm text-muted-foreground">
              <span className="mf-icon absolute top-0 left-0 size-9 rounded-[10px] [&_svg]:size-4">{r.icon}</span>
              {r.label}
            </dt>
            <dd className="font-medium text-ink tabular-nums">{r.value}</dd>
          </div>
        ))}
        <div className="flex items-baseline justify-between gap-3 border-t pt-4">
          <dt className="text-sm text-muted-foreground">Giá</dt>
          <dd className="text-2xl font-semibold tracking-tight text-ink tabular-nums">{formatVnd(priceVnd)}</dd>
        </div>
      </dl>
    </div>
  );
}
