import { Sparkles } from "lucide-react";

import { SUGGESTIONS, WELCOME } from "@/lib/assistant";

// Lời chào và 3 câu gợi ý viết sẵn, không gọi API. Bấm câu nào thì gửi đúng câu đó.
export function WelcomeMessage({ onPick, disabled }: { onPick(text: string): void; disabled?: boolean }) {
  return (
    <div className="grid gap-4">
      <p className="flex gap-3 rounded-3xl rounded-bl-lg border bg-card px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">
        <Sparkles aria-hidden="true" className="mt-1 size-4 shrink-0 text-brand" />
        <span>{WELCOME}</span>
      </p>
      <div className="grid gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            type="button"
            disabled={disabled}
            onClick={() => onPick(s)}
            className="rounded-full border border-line-strong bg-card px-4 py-2.5 text-left text-[15px] font-medium text-brand-deep transition-colors hover:border-brand/40 hover:bg-brand-soft/60 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-50"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
