import { Info } from "lucide-react";

import { DISCLAIMER } from "@/lib/constants";

export function Disclaimer() {
  return (
    <p className="flex gap-3 rounded-2xl bg-brand-soft px-4 py-3 text-sm text-ink">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand" />
      <span>{DISCLAIMER}</span>
    </p>
  );
}
