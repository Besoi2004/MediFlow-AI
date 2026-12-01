import { GitCompareArrows } from "lucide-react";
import Link from "next/link";

import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// nút trên nền tối: xanh ngọc sáng, chữ #062c30 (8:1)
const ON_DARK = "bg-aqua text-ink hover:bg-aqua-light";

// Dính dưới màn hình khi đã chọn ít nhất một gói để so sánh. Từ md chừa bên phải đúng chỗ nút trợ lý nổi
// (Kế hoạch 5); trên điện thoại thanh rộng hết màn hình, nút trợ lý tự nhấc lên trên thanh.
export function CompareBar({ codes, onClear }: { codes: string[]; onClear: () => void }) {
  if (codes.length === 0) return null;
  const ready = codes.length >= 2;
  return (
    <div className="sticky bottom-4 z-30 mt-6 flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-ink p-3 pl-4 text-white shadow-pop md:mr-[calc(var(--fab-size)+0.75rem)] sm:pl-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="hidden size-9 shrink-0 place-items-center rounded-full bg-white/10 sm:inline-grid">
          <GitCompareArrows aria-hidden="true" className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="text-base font-medium">
            Đã chọn {codes.length}/3 gói{ready ? "" : ", chọn thêm ít nhất 1 gói"}
          </p>
          <p className="truncate text-sm text-white/75">{codes.join(" · ")}</p>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 hover:text-white" onClick={onClear}>
          Bỏ chọn
        </Button>
        {ready ? (
          <Link href={`/compare?codes=${codes.join(",")}`} className={cn(buttonVariants({ size: "sm" }), ON_DARK)}>
            So sánh ({codes.length})
          </Link>
        ) : (
          <Button size="sm" disabled className={cn(ON_DARK, "disabled:opacity-60")}>
            So sánh ({codes.length})
          </Button>
        )}
      </div>
    </div>
  );
}
