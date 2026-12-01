import { Phone, Siren } from "lucide-react";

// Dấu hiệu cấp cứu: khung đỏ, chữ đậm, nút gọi 115 bấm được trên điện thoại.
export function UrgentAlert({ message }: { message: string }) {
  return (
    <div role="alert" className="grid gap-3 rounded-2xl border border-destructive/40 bg-danger-soft p-4 text-destructive">
      <p className="flex gap-2.5 font-semibold">
        <Siren aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>{message}</span>
      </p>
      <a
        href="tel:115"
        className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-destructive px-5 font-semibold text-white shadow-card transition-colors hover:bg-[color-mix(in_oklab,var(--color-destructive),black_12%)] focus-visible:ring-3 focus-visible:ring-destructive/30 focus-visible:outline-none"
      >
        <Phone aria-hidden="true" className="size-4" />
        Gọi 115
      </a>
    </div>
  );
}
