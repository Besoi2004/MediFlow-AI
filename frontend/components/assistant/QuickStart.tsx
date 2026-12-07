"use client";

import { useState } from "react";

import { MediAvatar } from "@/components/assistant/MediAvatar";
import { Button } from "@/components/ui/button";
import type { AgeGroup, Gender, QuickCity, QuickPurpose, QuickSearch, User } from "@/lib/api";
import { AGE_GROUPS, profileOf, QUICK_CITIES, QUICK_FIRST_QUESTION, QUICK_PURPOSES } from "@/lib/assistant";
import { cn } from "@/lib/utils";

// Bước 1 của Đặt khám nhanh: Medi hỏi, khách chọn bằng nút. Không có ô gõ, không gọi Gemini.
export function QuickStart({ user, busy, onSubmit }: { user: User | null; busy?: boolean; onSubmit(cmd: QuickSearch): void }) {
  const [forWhom, setForWhom] = useState<"self" | "other" | null>(null);
  const [age, setAge] = useState<AgeGroup | null>(null);
  const [gender, setGender] = useState<Gender | null>(null);
  const [purpose, setPurpose] = useState<QuickPurpose | null>(null);
  const [city, setCity] = useState<QuickCity | null>(null);

  const profile = forWhom === "self" ? profileOf(user) : null;
  const ready = forWhom !== null && (profile !== null || (age !== null && gender !== null));

  function submit() {
    if (forWhom === null) return;
    onSubmit({
      action: "search", for_whom: forWhom,
      age_group: profile ? null : age, gender: profile ? null : gender,
      purpose, city, offset: 0,
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex items-start gap-2">
        <MediAvatar size={28} animated={false} className="mt-1" />
        <p className="rounded-3xl rounded-bl-lg border bg-card px-4 py-2.5 text-[15px] leading-relaxed text-ink shadow-card">
          {QUICK_FIRST_QUESTION}
        </p>
      </div>
      <Group label="Đặt khám cho ai">
        <Choice on={forWhom === "self"} disabled={busy} onClick={() => setForWhom("self")}>Cho tôi</Choice>
        <Choice on={forWhom === "other"} disabled={busy} onClick={() => setForWhom("other")}>Cho người thân</Choice>
      </Group>
      {forWhom !== null &&
        (profile ? (
          <p className="px-1 text-sm text-muted-foreground">
            Theo hồ sơ: {profile.gender === "male" ? "nam" : "nữ"}, {profile.age} tuổi
          </p>
        ) : (
          <>
            <Group label="Độ tuổi">
              {AGE_GROUPS.map((g) => (
                <Choice key={g.value} on={age === g.value} disabled={busy} onClick={() => setAge(g.value)}>{g.label}</Choice>
              ))}
            </Group>
            <Group label="Giới tính">
              <Choice on={gender === "male"} disabled={busy} onClick={() => setGender("male")}>Nam</Choice>
              <Choice on={gender === "female"} disabled={busy} onClick={() => setGender("female")}>Nữ</Choice>
            </Group>
          </>
        ))}
      <Group label="Mục đích khám">
        {QUICK_PURPOSES.map((p) => (
          <Choice key={p.label} on={purpose === p.value} disabled={busy} onClick={() => setPurpose(p.value)}>{p.label}</Choice>
        ))}
      </Group>
      <Group label="Khu vực">
        {QUICK_CITIES.map((c) => (
          <Choice key={c.label} on={city === c.value} disabled={busy} onClick={() => setCity(c.value)}>{c.label}</Choice>
        ))}
      </Group>
      <Button disabled={!ready || busy} onClick={submit}>
        Tìm gói cho mình
      </Button>
    </div>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label} className="grid gap-1.5">
      <p className="px-1 text-xs font-medium text-muted-foreground">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Choice({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick(): void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "min-h-9 cursor-pointer rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-50",
        on ? "border-action bg-action text-white" : "border-line-strong bg-card text-brand-deep hover:border-brand/40 hover:bg-brand-soft/60",
      )}
    >
      {children}
    </button>
  );
}
