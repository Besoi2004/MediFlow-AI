"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useFinishAuth } from "@/components/auth/AuthForm";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";

export function RegisterView() {
  const next = useSearchParams().get("next");
  const finish = useFinishAuth(next);

  const query = next ? `?next=${encodeURIComponent(next)}` : "";
  const footer = (
    <>
      Đã có tài khoản?{" "}
      <Link href={`/login${query}`} className="mf-link">
        Đăng nhập
      </Link>
    </>
  );
  return (
    <AuthShell mode="register" query={query} title="Đăng ký" description="Tạo tài khoản khách hàng để đặt lịch gói khám." footer={footer}>
      <RegisterForm onSuccess={finish} />
    </AuthShell>
  );
}
