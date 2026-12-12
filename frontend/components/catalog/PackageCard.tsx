import { Building2, Check, GitCompareArrows, Users } from "lucide-react";
import Link from "next/link";

import { PackageIcon } from "@/components/catalog/PackageIcon";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import type { PackageSummary } from "@/lib/api";
import { TAG_LABEL } from "@/lib/constants";
import { formatAudience, formatVnd } from "@/lib/format";
import { cn } from "@/lib/utils";

export function PackageCard({
  pkg,
  compareSelected,
  onToggleCompare,
  compact,
  action,
}: {
  pkg: PackageSummary;
  compareSelected?: boolean;
  onToggleCompare?: () => void;
  compact?: boolean; // khung chat của trợ lý (Kế hoạch 5)
  action?: { label: string; onClick(): void; disabled?: boolean }; // nút chính của luồng đặt khám nhanh, thay cho link "Đặt lịch"
}) {
  return (
    <article
      className={cn(
        "mf-card flex flex-col transition-[translate,box-shadow,border-color] duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 hover:border-line-strong hover:shadow-lift motion-reduce:hover:translate-y-0",
        compact ? "gap-3 p-4" : "gap-4 p-5 sm:p-6",
        compareSelected && "border-brand/50 ring-3 ring-brand/15",
      )}
    >
      <div className="flex items-start gap-3.5">
        <span className={cn("mf-icon", compact && "size-9 rounded-xl")}>
          <PackageIcon tags={pkg.tags} />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg leading-snug font-semibold text-ink">{pkg.name}</h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{pkg.hospital_name}</span>
          </p>
        </div>
      </div>
      {compact && action && (
        <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Users aria-hidden="true" className="size-3.5 shrink-0" />
          {formatAudience(pkg)}
        </p>
      )}
      {!compact && (
        <div className="flex flex-wrap items-center gap-1.5">
          {pkg.tags.map((t) => (
            <Badge key={t}>{TAG_LABEL[t] ?? t}</Badge>
          ))}
          <Badge variant="outline">
            <Users aria-hidden="true" />
            {formatAudience(pkg)}
          </Badge>
        </div>
      )}
      <div className={cn("mt-auto flex flex-wrap items-end justify-between gap-3", !compact && "border-t pt-4")}>
        <p className="leading-tight">
          <span className="block text-xs text-muted-foreground">{pkg.code}</span>
          <span className="text-xl font-semibold text-ink tabular-nums">{formatVnd(pkg.price_vnd)}</span>
        </p>
        {onToggleCompare && (
          <Button variant={compareSelected ? "secondary" : "outline"} size="sm" aria-pressed={compareSelected} onClick={onToggleCompare}>
            {compareSelected ? <Check aria-hidden="true" /> : <GitCompareArrows aria-hidden="true" />}
            {compareSelected ? "Bỏ so sánh" : "So sánh"}
          </Button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link href={`/packages/${pkg.code}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
          Chi tiết
        </Link>
        {action ? (
          <Button size="sm" disabled={action.disabled} onClick={action.onClick}>
            {action.label}
          </Button>
        ) : (
          <Link href={`/book/${pkg.code}`} className={buttonVariants({ size: "sm" })}>
            Đặt lịch
          </Link>
        )}
      </div>
    </article>
  );
}
