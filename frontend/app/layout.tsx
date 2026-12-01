import type { Metadata } from "next";
import { Inter } from "next/font/google";

import { AuthProvider } from "@/components/auth/AuthProvider";

// Font của MediFlow Design System: Inter, có bộ chữ tiếng Việt. Dùng chung cho trang chủ (biến --font-inter
// trong khối TOKENS của app/page.tsx) và các trang app (globals.css).
const inter = Inter({ variable: "--font-inter", subsets: ["vietnamese", "latin"], display: "swap" });

export const metadata: Metadata = {
  title: "MediFlow",
  description: "Đặt lịch gói khám sức khỏe định kỳ, có trợ lý AI",
};

// CSS không import ở đây: trang chủ nạp bộ giao diện của taste-skill (public/assets),
// các trang app nạp Tailwind + shadcn trong app/(app)/layout.tsx.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={inter.variable}
      // các thuộc tính của taste-skill (trang chủ); trang app không nạp kit nên không ảnh hưởng
      data-type="software"
      data-radius="soft"
      data-ground="sky"
      data-buttons="solid"
      data-motion=""
      suppressHydrationWarning
    >
      <head>
        {/* Hai dòng đầu trang của taste-skill (hero hiện dần một lần, moment cuộn); vô hại ở trang app */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "document.documentElement.classList.add('m-enter');setTimeout(()=>document.documentElement.classList.add('m-enter-done'),700);" +
              "document.documentElement.classList.add('mo-js');setTimeout(()=>document.documentElement.classList.add('mo-safe'),2500)",
          }}
        />
      </head>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
