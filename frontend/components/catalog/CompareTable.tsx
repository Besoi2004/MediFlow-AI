import { CircleCheck, Minus } from "lucide-react";
import Link from "next/link";

import { CategoryIcon } from "@/components/catalog/PackageIcon";
import type { CompareData } from "@/lib/api";
import { byCategory, CATEGORY_LABEL } from "@/lib/constants";
import { formatVnd } from "@/lib/format";

// Hạng mục mà các gói không giống nhau: gói có, gói không
export function onlyDifferent(rows: CompareData["rows"]) {
  return rows.filter((r) => new Set(r.included).size > 1);
}

// Trên màn hình hẹp chỉ bảng cuộn ngang, cả trang không cuộn; cột "Hạng mục" dính bên trái khi cuộn.
// diffOnly: chỉ hiện hạng mục khác nhau giữa các gói.
export function CompareTable({ data, diffOnly = false }: { data: CompareData; diffOnly?: boolean }) {
  const cols = data.packages.length;
  const rows = diffOnly ? onlyDifferent(data.rows) : data.rows;
  if (rows.length === 0)
    return <p className="mf-card rounded-3xl p-6 text-base text-muted-foreground">Các gói có cùng hạng mục, không có điểm khác nhau.</p>;
  return (
    <div className="mf-card relative overflow-x-auto rounded-3xl">
      <table className="w-full min-w-[640px] border-collapse text-left text-base">
        <thead>
          <tr className="border-b align-top">
            <th scope="col" className="sticky left-0 z-10 w-2/5 min-w-40 bg-card p-4 text-sm font-medium text-muted-foreground sm:p-5">
              Hạng mục
            </th>
            {data.packages.map((p) => (
              <th key={p.code} scope="col" className="min-w-44 p-4 font-normal sm:p-5">
                <Link href={`/packages/${p.code}`} className="mf-link block text-base leading-snug font-semibold text-ink">
                  {p.name}
                </Link>
                <span className="mt-1 block text-sm text-muted-foreground">{p.hospital_name}</span>
                <span className="mt-2 inline-block rounded-full bg-brand-soft px-2.5 py-1 text-base font-semibold text-brand-deep tabular-nums">
                  {formatVnd(p.price_vnd)}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {byCategory(rows).map(([category, rows]) => [
            <tr key={category} className="bg-surface">
              <th colSpan={cols + 1} scope="colgroup" className="px-4 py-2.5 text-sm font-semibold text-ink sm:px-5">
                <span className="sticky left-4 inline-flex items-center gap-2 sm:left-5">
                  <span className="mf-icon size-6 rounded-lg [&_svg]:size-3.5">
                    <CategoryIcon category={category} />
                  </span>
                  {CATEGORY_LABEL[category] ?? category}
                </span>
              </th>
            </tr>,
            ...rows.map((r) => (
              <tr key={r.item_code} className="mf-msg border-b last:border-0">
                <th scope="row" className="sticky left-0 z-10 min-w-40 bg-card p-4 font-normal shadow-[1px_0_0_var(--color-border)] sm:px-5">
                  {r.item_name}
                </th>
                {r.included.map((yes, i) => (
                  <td key={data.packages[i].code} className="p-4 sm:px-5">
                    {yes ? (
                      <CircleCheck aria-hidden="true" className="size-5 fill-teal-soft text-teal-strong" />
                    ) : (
                      <Minus aria-hidden="true" className="size-5 text-muted-foreground" />
                    )}
                    <span className="sr-only">{yes ? "Có" : "Không có"}</span>
                  </td>
                ))}
              </tr>
            )),
          ])}
        </tbody>
      </table>
    </div>
  );
}
