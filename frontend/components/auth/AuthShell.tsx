import { CalendarCheck, GitCompareArrows, ShieldCheck } from "lucide-react";
import Link from "next/link";

import { BrandMark } from "@/components/BrandMark";
import { cn } from "@/lib/utils";

const POINTS = [
  { icon: <GitCompareArrows aria-hidden="true" />, title: "So sánh gói khám", text: "Đặt tối đa 3 gói cạnh nhau, xem hạng mục nào có, hạng mục nào không." },
  { icon: <CalendarCheck aria-hidden="true" />, title: "Giờ còn trống thật", text: "Chọn khung giờ còn chỗ, lịch hẹn giữ đúng giá lúc bạn xác nhận." },
  { icon: <ShieldCheck aria-hidden="true" />, title: "Dữ liệu mô phỏng", text: "Bệnh viện trên MediFlow là mô phỏng của một đồ án học tập." },
];

// Khung chung của trang đăng nhập và đăng ký: cột giới thiệu (từ lg) bên trái, thẻ form bên phải.
// mode và query: thanh chuyển Đăng nhập/Đăng ký trên đầu thẻ (giữ ?next= khi chuyển), vệt chọn trượt vào từ phía trang cũ.
export function AuthShell({ mode, query = "", title, description, children, footer }: {
  mode: "login" | "register";
  query?: string;
  title: string;
  description: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-5xl items-stretch gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-6">
      <aside aria-label="Về MediFlow" className="mf-in hidden flex-col justify-center gap-10 rounded-[2rem] bg-linear-160 from-brand-soft to-teal-soft p-10 lg:flex">
        <div className="space-y-4">
          <BrandMark className="size-9" />
          <p className="max-w-sm text-2xl leading-snug font-semibold tracking-tight text-balance text-ink">
            Đặt gói khám sức khỏe định kỳ ở Hà Nội, TP.HCM và Đà Nẵng.
          </p>
        </div>
        <ul className="space-y-5">
          {POINTS.map((p) => (
            <li key={p.title} className="flex gap-4">
              <span className="mf-icon bg-card">{p.icon}</span>
              <span>
                <span className="block font-semibold text-ink">{p.title}</span>
                <span className="block text-base text-muted-foreground">{p.text}</span>
              </span>
            </li>
          ))}
        </ul>
      </aside>
      <div className="mx-auto w-full max-w-md space-y-5 lg:max-w-none lg:py-6">
        <div className="mf-card mf-in rounded-[2rem] p-6 [animation-delay:100ms] sm:p-8">
          <nav aria-label="Đăng nhập hoặc đăng ký" className="relative mb-7 grid grid-cols-2 rounded-full bg-muted p-1">
            <span
              aria-hidden="true"
              className={cn("absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-card shadow-card", mode === "register" ? "mf-pill-register translate-x-full" : "mf-pill-login")}
            />
            {(["login", "register"] as const).map((m) => (
              <Link
                key={m}
                href={`/${m}${query}`}
                aria-current={mode === m ? "page" : undefined}
                className="relative grid h-11 place-items-center rounded-full text-base font-semibold text-muted-foreground transition-colors aria-[current=page]:text-ink focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                {m === "login" ? "Đăng nhập" : "Đăng ký"}
              </Link>
            ))}
          </nav>
          <div className="mb-6 space-y-2">
            <h1 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h1>
            <p className="text-base text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
        <p className="text-center text-base">{footer}</p>
      </div>
    </div>
  );
}
