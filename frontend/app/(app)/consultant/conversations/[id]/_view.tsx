"use client";

import { ArrowLeft, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import { MessageList } from "@/components/assistant/MessageList";
import { useAuth } from "@/components/auth/AuthProvider";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, PageSkeleton } from "@/components/PageState";
import { buttonVariants } from "@/components/ui/button";
import type { Conversation } from "@/lib/api";
import { consultantAccess, loginHref } from "@/lib/nav";
import { useApi } from "@/lib/useApi";

const BACK = "/consultant?tab=alerts";

// Tư vấn viên đọc lại hội thoại của khách với trợ lý: bản đã che thông tin cá nhân, chỉ đọc (không chọn giờ được).
export function ConversationView() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading, error: authError, refresh } = useAuth();
  const access = consultantAccess({ loading, user, error: authError });
  const conv = useApi<Conversation>(access === "ok" ? `/consultant/conversations/${encodeURIComponent(id)}` : null);

  useEffect(() => {
    if (access === "login" || conv.error?.status === 401) router.replace(loginHref());
  }, [access, conv.error, router]);

  if (access === "wait" || access === "login") return <PageSkeleton />;
  if (access === "retry") return <ErrorState message={authError!.message} onRetry={refresh} />;
  if (access === "forbidden") return <EmptyState message="Trang này chỉ dành cho tư vấn viên." />;

  const back = (
    <Link href={BACK} className={buttonVariants({ variant: "outline", size: "sm" })}>
      <ArrowLeft aria-hidden="true" />
      Quay lại cảnh báo
    </Link>
  );
  const e = conv.error;
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader
        crumbs={[{ href: BACK, label: "Tư vấn viên" }]}
        title="Hội thoại với trợ lý"
        description={
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck aria-hidden="true" className="size-4 text-brand" />
            Số điện thoại, email, CCCD và tên khách tự giới thiệu đã được che trước khi lưu.
          </span>
        }
        actions={back}
      />
      {e && e.status === 404 ? (
        <EmptyState message="Không tìm thấy cuộc trò chuyện." />
      ) : e && e.status !== 401 ? (
        <ErrorState message={e.message} onRetry={conv.retry} />
      ) : !conv.data ? (
        <PageSkeleton />
      ) : conv.data.messages.length === 0 ? (
        <EmptyState message="Cuộc trò chuyện chưa có tin nhắn nào." />
      ) : (
        <div className="mf-card bg-surface p-4 sm:p-6">
          <MessageList messages={conv.data.messages} />
        </div>
      )}
    </div>
  );
}
