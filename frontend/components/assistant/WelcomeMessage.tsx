import { MediAvatar } from "@/components/assistant/MediAvatar";
import { MEDI_SUGGESTIONS, MEDI_WELCOME } from "@/lib/assistant";

// Lời chào của Medi, nút "Đặt khám nhanh" và 3 câu gợi ý viết sẵn, không gọi API. Bấm câu nào thì gửi đúng câu đó.
export function WelcomeMessage({ onPick, onQuick, disabled }: { onPick(text: string): void; onQuick(): void; disabled?: boolean }) {
  return (
    <div className="grid gap-4">
      <div className="flex items-start gap-2">
        <MediAvatar size={28} className="mt-1" />
        <p className="rounded-3xl rounded-bl-lg border bg-card px-4 py-3 text-[15px] leading-relaxed text-ink shadow-card">{MEDI_WELCOME}</p>
      </div>
      <button
        type="button"
        disabled={disabled}
        onClick={onQuick}
        className="rounded-full bg-action px-4 py-2.5 text-[15px] font-semibold text-white transition-colors hover:bg-action-hover focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-none disabled:opacity-50"
      >
        Đặt khám nhanh
      </button>
      <div className="grid gap-2">
        {MEDI_SUGGESTIONS.map((s) => (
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
