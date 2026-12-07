"use client";

import { useEffect, useState } from "react";

export const SLOW_SERVER_HINT = "Máy chủ đang khởi động, có thể mất tới 1 phút…";

// Backend trên Render (gói miễn phí) ngủ khi không ai dùng; lần gọi đầu mất 30–60 giây.
// Chờ quá afterMs thì báo cho người dùng biết, thay vì để họ nhìn khung trống.
export function SlowServerHint({ active = true, afterMs = 5000, className }: {
  active?: boolean;
  afterMs?: number;
  className?: string;
}) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setSlow(true), afterMs);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [active, afterMs]);

  if (!active || !slow) return null;
  return (
    <p role="status" className={className ?? "text-sm text-muted-foreground"}>
      {SLOW_SERVER_HINT}
    </p>
  );
}
