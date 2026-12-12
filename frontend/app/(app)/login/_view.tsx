"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useFinishAuth } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";

export function LoginView() {
  const next = useSearchParams().get("next");
  const finish = useFinishAuth(next);

  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  const footer = (
    <>
      Chưa có tài khoản?{" "}
      <Link href={`/register${query}`} className="mf-link">
        Đăng ký
      </Link>
    </>
  );
  return (
    <AuthShell mode="login" query={query} title="Đăng nhập" description="Đăng nhập để đặt lịch khám và xem lịch hẹn của bạn." footer={footer}>
      <LoginForm onSuccess={finish} />
    </AuthShell>
  );
}
