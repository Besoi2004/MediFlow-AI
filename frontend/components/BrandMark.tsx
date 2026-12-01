import { cn } from "@/lib/utils";

// Dấu logo MediFlow: ba thanh bo tròn, cùng hình "stack" của trang chủ (public/assets/system.css).
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-6 shrink-0 fill-current text-brand", className)}>
      <rect x="2" y="2.5" width="20" height="5.5" rx="2.75" />
      <rect x="2" y="9.25" width="14" height="5.5" rx="2.75" />
      <rect x="2" y="16" width="8" height="5.5" rx="2.75" />
    </svg>
  );
}

// Logo về trang chủ: trang chủ nạp bộ giao diện riêng nên dùng <a> (tải lại cả trang), không dùng <Link>.
export function BrandLink({ className }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a
      href="/"
      className={cn(
        "inline-flex h-10 items-center gap-2 rounded-lg text-lg font-semibold tracking-tight text-ink focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none",
        className,
      )}
    >
      <BrandMark />
      MediFlow
    </a>
  );
}
