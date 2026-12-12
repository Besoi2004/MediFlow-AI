"use client";

import { Building2, CalendarCheck, Headset, LogOut, MenuIcon, Stethoscope } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useState } from "react";

import { useAuth } from "@/components/auth/AuthProvider";
import { BrandLink } from "@/components/BrandMark";
import { Button, buttonVariants } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { ApiError } from "@/lib/api";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ReactNode };

// Chữ cái đầu của tên cuối (Nguyễn Văn An → A) cho ô avatar.
function initial(name: string) {
  return name.trim().split(/\s+/).pop()?.charAt(0).toUpperCase() ?? "?";
}

// Tô đậm mục đang xem. usePathname treo khi prerender trang có tham số động (/hospitals/[code]),
// nên phần này nằm trong <Suspense>: bản dự phòng là cùng các mục, chưa tô.
function NavLinks({ links, current, onNavigate, mobile }: { links: NavItem[]; current?: string; onNavigate?: () => void; mobile?: boolean }) {
  return links.map((l) => {
    const active = current !== undefined && (current === l.href || current.startsWith(`${l.href}/`));
    return (
      <Link
        key={l.href}
        href={l.href}
        onClick={onNavigate}
        aria-current={active ? "page" : undefined}
        className={cn(
          "flex items-center gap-2 rounded-full font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none [&_svg]:size-4 [&_svg]:shrink-0",
          mobile ? "h-14 px-3 text-base [&_svg]:size-5" : "h-10 px-3 text-[15px] [&_svg]:hidden lg:[&_svg]:block",
          active ? "bg-brand-soft text-brand-deep" : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        {l.icon}
        {l.label}
      </Link>
    );
  });
}

function ActiveNavLinks(props: { links: NavItem[]; onNavigate?: () => void; mobile?: boolean }) {
  return <NavLinks {...props} current={usePathname()} />;
}

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const [open, setOpen] = useState(false);
  // header nằm trong layout, không unmount khi đổi trang: lỗi đăng xuất có nút đóng
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const links: NavItem[] = [
    { href: "/hospitals", label: "Bệnh viện", icon: <Building2 aria-hidden="true" /> },
    { href: "/packages", label: "Gói khám", icon: <Stethoscope aria-hidden="true" /> },
    ...(user?.role === "customer" ? [{ href: "/bookings", label: "Lịch của tôi", icon: <CalendarCheck aria-hidden="true" /> }] : []),
    ...(user?.role === "consultant" ? [{ href: "/consultant", label: "Tư vấn viên", icon: <Headset aria-hidden="true" /> }] : []),
  ];

  async function onLogout() {
    setOpen(false);
    setLogoutError(null);
    try {
      await logout();
    } catch (e) {
      return setLogoutError(`Chưa đăng xuất được. ${e instanceof ApiError ? e.message : "Có lỗi xảy ra"}`);
    }
    window.location.reload(); // trang cần đăng nhập sẽ được proxy chuyển về /login
  }

  const avatar = user && (
    <span aria-hidden="true" className="inline-grid size-9 shrink-0 place-items-center rounded-full bg-teal-soft text-sm font-semibold text-teal-strong">
      {initial(user.full_name)}
    </span>
  );

  const nav = (mobile: boolean) => (
    <Suspense fallback={<NavLinks links={links} mobile={mobile} onNavigate={() => setOpen(false)} />}>
      <ActiveNavLinks links={links} mobile={mobile} onNavigate={() => setOpen(false)} />
    </Suspense>
  );

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md supports-backdrop-filter:bg-background/80">
      <div className="mx-auto flex h-16 w-full max-w-page items-center gap-3 px-4 sm:px-6 lg:gap-5 lg:px-8">
        <a
          href="#noi-dung"
          className="sr-only rounded-full bg-action px-4 py-2 font-semibold text-white focus:not-sr-only focus:absolute focus:top-3 focus:left-4 focus:z-50"
        >
          Bỏ qua tới nội dung
        </a>
        <BrandLink />
        <nav aria-label="Chính" className="hidden flex-1 items-center gap-1 md:flex">
          {nav(false)}
        </nav>
        <div className="ml-auto hidden min-w-0 items-center gap-3 md:flex">
          {loading ? null : user ? (
            <>
              <span className="flex min-w-0 items-center gap-2.5">
                {avatar}
                <span className="hidden max-w-44 truncate text-[15px] font-medium lg:block">{user.full_name}</span>
              </span>
              <Button variant="outline" size="sm" onClick={onLogout}>
                <LogOut aria-hidden="true" />
                Đăng xuất
              </Button>
            </>
          ) : (
            <Link className={buttonVariants({ size: "sm" })} href="/login">
              Đăng nhập
            </Link>
          )}
        </div>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger render={<Button variant="outline" size="icon" className="ml-auto md:hidden" aria-label="Mở menu" />}>
            <MenuIcon />
          </SheetTrigger>
          <SheetContent side="right" className="gap-1 p-4 pt-16">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <nav aria-label="Chính" className="flex flex-col gap-1">
              {nav(true)}
            </nav>
            <div className="mt-4 border-t pt-4">
              {loading ? null : user ? (
                <div className="flex flex-col gap-4">
                  <span className="flex min-w-0 items-center gap-3 px-1">
                    {avatar}
                    <span className="truncate font-medium">{user.full_name}</span>
                  </span>
                  <Button variant="outline" className="w-full" onClick={onLogout}>
                    <LogOut aria-hidden="true" />
                    Đăng xuất
                  </Button>
                </div>
              ) : (
                <Link className={buttonVariants({ className: "w-full" })} href="/login" onClick={() => setOpen(false)}>
                  Đăng nhập
                </Link>
              )}
            </div>
          </SheetContent>
        </Sheet>
      </div>
      {logoutError && (
        <div className="mx-auto flex w-full max-w-page items-center gap-3 px-4 pb-3 sm:px-6 lg:px-8">
          <p role="alert" className="text-base text-destructive">
            {logoutError}
          </p>
          <Button variant="ghost" size="sm" onClick={() => setLogoutError(null)}>
            Đóng
          </Button>
        </div>
      )}
    </header>
  );
}
