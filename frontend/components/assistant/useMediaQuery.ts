"use client";

import { useSyncExternalStore } from "react";

// Kết quả của một truy vấn media (màn hình hẹp, giảm chuyển động), cập nhật khi đổi. Phía máy chủ luôn là false.
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
