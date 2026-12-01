import "../globals.css";

import { BrandMark } from "@/components/BrandMark";
import { SiteHeader } from "@/components/SiteHeader";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background font-sans text-foreground antialiased">
      <SiteHeader />
      {/* pb chừa chỗ cho nút trợ lý nổi ở góc phải dưới (Kế hoạch 5): nội dung cuối trang không nằm dưới nút */}
      <main id="noi-dung" className="mx-auto w-full max-w-page flex-1 px-4 pt-6 pb-[calc(var(--fab-size)+var(--fab-offset)*2)] sm:px-6 sm:pt-8 lg:px-8 lg:pt-10">
        {children}
      </main>
      <footer className="border-t bg-card">
        <div className="mx-auto flex w-full max-w-page flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-6 text-sm text-muted-foreground sm:px-6 lg:px-8">
          <span className="flex items-center gap-2 font-medium text-ink">
            <BrandMark className="size-5" />
            MediFlow
          </span>
          <span>Đồ án học tập. Bệnh viện, gói khám và giờ khám đều là dữ liệu mô phỏng.</span>
        </div>
      </footer>
    </div>
  );
}
