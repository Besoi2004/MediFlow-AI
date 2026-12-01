import type { Metadata } from "next";
import { Suspense } from "react";

import { PageSkeleton } from "@/components/PageState";

import { ConversationView } from "./_view";

export const metadata: Metadata = { title: "Hội thoại · Tư vấn viên · MediFlow" };

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ConversationView />
    </Suspense>
  );
}
