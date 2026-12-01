import { PageHeader } from "@/components/PageHeader";

export default function Page() {
  return <PageHeader crumbs={[{ href: "/consultant", label: "Tư vấn viên" }]} title="Hội thoại" />;
}
