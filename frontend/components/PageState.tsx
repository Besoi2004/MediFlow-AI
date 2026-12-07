import { CircleAlert, Inbox, RotateCw } from "lucide-react";

import { SlowServerHint } from "@/components/SlowServerHint";
import { Button } from "@/components/ui/button";

export function PageSkeleton({ slowHintAfterMs = 5000 }: { slowHintAfterMs?: number }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Đang tải">
      <SlowServerHint afterMs={slowHintAfterMs} />
      <div className="space-y-3">
        <div className="h-8 w-2/3 max-w-md animate-pulse rounded-lg bg-muted" />
        <div className="h-5 w-1/2 max-w-sm animate-pulse rounded-lg bg-muted" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {[0, 1, 2].map((i) => (
          <div key={i} className="mf-card space-y-4 p-6">
            <div className="size-10 animate-pulse rounded-2xl bg-muted" />
            <div className="h-5 w-3/4 animate-pulse rounded-md bg-muted" />
            <div className="h-4 w-1/2 animate-pulse rounded-md bg-muted" />
            <div className="h-10 animate-pulse rounded-full bg-muted" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="mf-card flex flex-col items-start gap-4 p-6 sm:flex-row sm:items-center">
      <span className="mf-icon bg-danger-soft text-destructive">
        <CircleAlert aria-hidden="true" />
      </span>
      <p className="flex-1 text-base">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Thử lại
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ message, children }: { message: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-line-strong bg-card/60 px-6 py-10 text-center">
      <span className="mf-icon size-12 rounded-2xl bg-muted text-muted-foreground [&_svg]:size-6">
        <Inbox aria-hidden="true" />
      </span>
      <p className="max-w-md text-base text-muted-foreground">{message}</p>
      {children}
    </div>
  );
}
