"use client";

import { useAssistant } from "@/components/assistant/AssistantProvider";
import { useAuth } from "@/components/auth/AuthProvider";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Đăng nhập hoặc đăng ký ngay trong khung chat. Xong thì backend đã chuyển hội thoại khách sang tài khoản:
// tải lại người dùng và hội thoại (lúc này đọc theo tài khoản), nội dung chat không mất.
export function InlineLogin({ title }: { title: string }) {
  const { refresh } = useAuth();
  const { reloadAfterLogin } = useAssistant();
  const done = async () => {
    await refresh();
    await reloadAfterLogin();
  };
  return (
    <div className="grid gap-3 rounded-3xl border bg-card p-4 shadow-card">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <Tabs defaultValue="login">
        <TabsList className="w-full">
          <TabsTrigger value="login">Đăng nhập</TabsTrigger>
          <TabsTrigger value="register">Đăng ký</TabsTrigger>
        </TabsList>
        <TabsContent value="login" className="pt-2">
          <LoginForm compact onSuccess={done} />
        </TabsContent>
        <TabsContent value="register" className="pt-2">
          <RegisterForm compact onSuccess={done} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
