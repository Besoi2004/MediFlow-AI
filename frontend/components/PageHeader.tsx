import { ChevronRight } from "lucide-react";
import Link from "next/link";

// Đầu trang chung của mọi trang app: đường dẫn, tiêu đề, mô tả và nút thao tác bên phải.
export function PageHeader({
  title,
  description,
  crumbs,
  actions,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  crumbs?: { href: string; label: string }[];
  actions?: React.ReactNode;
}) {
  return (
    <header className="mf-in space-y-3">
      {crumbs && crumbs.length > 0 && (
        <nav aria-label="Đường dẫn">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            {crumbs.map((c) => (
              <li key={c.href} className="flex items-center gap-1">
                <Link href={c.href} className="rounded-sm hover:text-foreground hover:underline focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none">
                  {c.label}
                </Link>
                <ChevronRight aria-hidden="true" className="size-3.5" />
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 space-y-2">
          <h1 className="text-3xl leading-tight font-bold tracking-tight text-balance text-ink sm:text-4xl lg:text-[2.75rem]">{title}</h1>
          {description && <p className="max-w-2xl text-base text-pretty text-muted-foreground sm:text-lg">{description}</p>}
        </div>
        {actions && <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">{actions}</div>}
      </div>
    </header>
  );
}

// Tiêu đề một khối trong trang (h2), có biểu tượng và phần phụ bên phải.
export function SectionTitle({ id, icon, children, aside }: { id?: string; icon?: React.ReactNode; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 id={id} className="flex items-center gap-2.5 text-lg font-semibold tracking-tight text-ink">
        {icon && <span className="mf-icon size-8 rounded-xl [&_svg]:size-4">{icon}</span>}
        {children}
      </h2>
      {aside}
    </div>
  );
}
