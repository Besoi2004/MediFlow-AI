"use client";

import { useEffect } from "react";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import type { PageContext } from "@/lib/api";

// Trang báo cho trợ lý biết khách đang xem gì ("gói này", "bệnh viện này").
// cacheComponents giữ trang đã rời ở trạng thái ẩn và chạy cleanup lúc ẩn; trang mới có thể đặt ngữ cảnh trước khi
// trang cũ dọn, nên chỉ trả về "other" khi ngữ cảnh hiện tại vẫn là của trang này.
export function usePageContext(ctx: PageContext) {
  const { setPageContext } = useAssistant();
  const key = JSON.stringify(ctx);
  useEffect(() => {
    setPageContext(JSON.parse(key));
    return () => setPageContext((cur) => (JSON.stringify(cur) === key ? { page: "other" } : cur));
  }, [key, setPageContext]);
}
