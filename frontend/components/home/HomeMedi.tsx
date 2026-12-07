"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { AssistantWidget } from "@/components/assistant/AssistantWidget";
import { usePageContext } from "@/components/assistant/usePageContext";
import { PortalContainer } from "@/components/ui/portal-container";

// Medi trên trang chủ. Trang chủ nạp bộ kit riêng, không nạp Tailwind: Medi nằm trong Shadow DOM với bản Tailwind
// dựng riêng (public/medi/medi.css, từ scripts/medi-css.mjs), nên hai bộ CSS không chạm nhau. Hộp thoại (Dialog,
// Sheet) gắn vào bên trong Shadow DOM qua PortalContainer. @property bị bỏ qua trong Shadow DOM nên medi-props.css
// nạp vào <head> của trang (chỉ khai báo biến --tw-*, --medi-angle, không có selector nào chạm vào kit).
// Phần tử host cao bằng ô "Hỏi Medi" ở cuối trang: chừa chỗ để ô cố định giữa đáy không che chân trang, cùng màu
// nền với chân trang tối (--p-inv-bg trong khối TOKENS của app/page.tsx) để chân trang trông như cũ, chỉ dài hơn.
export function HomeMedi() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [root, setRoot] = useState<HTMLElement | null>(null);
  const [styled, setStyled] = useState(false);
  usePageContext({ page: "home" });

  useEffect(() => {
    const host = hostRef.current!;
    // StrictMode chạy effect hai lần: shadow root chỉ gắn được một lần, lần sau dùng lại
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: "open" });
    let el = shadow.firstElementChild as HTMLElement | null;
    if (!el) {
      el = document.createElement("div");
      shadow.append(el);
    }
    setRoot(el);
  }, []);

  return (
    // ẩn tới khi medi.css tải xong: không nháy giao diện chưa có CSS
    <div
      ref={hostRef}
      style={{ height: "var(--ask-space, 96px)", background: "var(--p-inv-bg)", visibility: styled ? undefined : "hidden" }}
    >
      <link rel="stylesheet" precedence="medi" href="/medi/medi-props.css" />
      {root &&
        createPortal(
          <PortalContainer value={root}>
            <div className="font-sans text-foreground antialiased">
              <link
                rel="stylesheet"
                href="/medi/medi.css"
                onLoad={() => setStyled(true)}
                onError={() => {
                  // thiếu CSS (chưa chạy npm run medi-css, lỗi mạng): vẫn hiện Medi, xấu nhưng dùng được
                  console.warn("Không tải được /medi/medi.css: Medi hiện không có kiểu");
                  setStyled(true);
                }}
              />
              <AssistantWidget />
            </div>
          </PortalContainer>,
          root,
        )}
    </div>
  );
}
