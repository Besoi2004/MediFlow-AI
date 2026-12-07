import { QUICK_STEPS } from "@/lib/assistant";
import { cn } from "@/lib/utils";

// Ba ô tiến độ của Đặt khám nhanh: ô hiện tại tô màu.
export function QuickProgress({ stage }: { stage: 1 | 2 | 3 }) {
  return (
    <ol className="grid grid-cols-3 gap-1.5" aria-label="Tiến độ đặt khám nhanh">
      {QUICK_STEPS.map((label, i) => {
        const current = i + 1 === stage;
        return (
          <li
            key={label}
            aria-current={current ? "step" : undefined}
            className={cn(
              "rounded-full px-2 py-1 text-center text-xs font-medium",
              current ? "bg-action text-white" : i + 1 < stage ? "bg-brand-soft text-brand-deep" : "bg-muted text-muted-foreground",
            )}
          >
            {label}
          </li>
        );
      })}
    </ol>
  );
}
