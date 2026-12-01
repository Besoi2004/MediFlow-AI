"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { Field, invalid } from "@/components/auth/AuthForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { api, ApiError, type User } from "@/lib/api";

// Form đăng nhập dùng chung cho trang /login và khung chat của trợ lý (compact: id riêng, khoảng cách gọn).
// onSuccess: trang thì tải lại người dùng rồi chuyển trang; khung chat thì tải lại người dùng và hội thoại.
export function LoginForm({ onSuccess, compact }: { onSuccess(user: User): Promise<void> | void; compact?: boolean }) {
  const id = (f: string) => (compact ? `chat-${f}` : f); // trang /login và khung chat có thể cùng hiện
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const done = useRef(false);

  // cacheComponents giữ trang đã rời (Activity): đăng nhập xong mà quay lại /login (401) thì form phải mới, không kẹt
  // "Đang đăng nhập…" với mật khẩu cũ. Cleanup chạy khi trang bị ẩn; chưa gửi xong thì giữ chữ đang gõ dở.
  useLayoutEffect(() => {
    const form = formRef.current;
    return () => {
      if (!done.current) return;
      done.current = false;
      form?.reset();
      setPending(false);
      setError(null);
      setFieldErrors({});
    };
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setPending(true);
    setError(null);
    setFieldErrors({});
    try {
      const user = await api<User>("/auth/login", {
        method: "POST",
        json: { email: form.get("email") || undefined, password: form.get("password") || undefined },
      });
      done.current = true;
      await onSuccess(user);
    } catch (err) {
      const e = err instanceof ApiError ? err : new ApiError(0, "Có lỗi xảy ra");
      setFieldErrors(e.fieldErrors);
      if (Object.keys(e.fieldErrors).length === 0) setError(e.message);
      setPending(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className={compact ? "grid gap-3" : "grid gap-5"}>
      <Field id={id("email")} label="Email" error={fieldErrors.email}>
        <Input id={id("email")} name="email" type="email" autoComplete="email" required {...invalid(id("email"), fieldErrors.email)} />
      </Field>
      <Field id={id("password")} label="Mật khẩu" error={fieldErrors.password}>
        <Input
          id={id("password")}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          {...invalid(id("password"), fieldErrors.password)}
        />
      </Field>
      {error && (
        <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" size={compact ? "default" : "lg"} className="mt-1 w-full" disabled={pending}>
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </Button>
    </form>
  );
}
