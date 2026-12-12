import { ArrowRight, Building2, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { Hospital } from "@/lib/api";

export function HospitalCard({ hospital }: { hospital: Hospital }) {
  return (
    <Link
      href={`/hospitals/${hospital.code}`}
      className="group mf-card flex flex-col gap-4 rounded-3xl p-6 sm:p-7 transition-[translate,box-shadow,border-color] duration-(--dur-base) ease-(--ease-out) hover:-translate-y-1 motion-reduce:hover:translate-y-0 hover:border-brand/30 hover:shadow-lift focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="mf-icon size-12 rounded-2xl [&_svg]:size-6">
          <Building2 aria-hidden="true" />
        </span>
        <Badge variant="outline">
          <MapPin aria-hidden="true" />
          {hospital.city}
        </Badge>
      </div>
      <div className="space-y-2">
        <h3 className="text-xl leading-snug font-semibold text-ink">{hospital.name}</h3>
        <p className="text-base text-muted-foreground">{hospital.description}</p>
      </div>
      <dl className="grid gap-2 border-t pt-4 text-sm text-muted-foreground">
        <div>
          <dt className="sr-only">Địa chỉ</dt>
          <dd className="flex items-start gap-2">
            <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {hospital.address}
          </dd>
        </div>
        <div>
          <dt className="sr-only">Điện thoại</dt>
          <dd className="flex items-center gap-2 tabular-nums">
            <Phone aria-hidden="true" className="size-4 shrink-0" />
            {hospital.phone}
          </dd>
        </div>
      </dl>
      <p className="mt-auto flex items-center gap-1.5 text-sm font-semibold text-action">
        Xem các gói khám
        <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-0.5" />
      </p>
    </Link>
  );
}
