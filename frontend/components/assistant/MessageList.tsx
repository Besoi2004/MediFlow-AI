import { BlockView } from "@/components/assistant/BlockView";
import type { ChatMessage } from "@/lib/api";
import { isKnownBlock, richText } from "@/lib/assistant";
import { cn } from "@/lib/utils";

// Tin của khách canh phải, tin của trợ lý canh trái kèm các khối dữ liệu.
// Chữ render bằng phần tử React (React tự thoát ký tự HTML), xuống dòng bằng whitespace-pre-wrap.
export function MessageList({ messages, onPickSlot, busy }: {
  messages: ChatMessage[];
  onPickSlot?: (text: string) => void; // không truyền: chỉ đọc (trang đọc hội thoại của tư vấn viên)
  busy?: boolean;
}) {
  return (
    <ol className="grid gap-4">
      {messages.map((m, i) => {
        const blocks = m.role === "assistant" ? m.blocks.filter(isKnownBlock) : [];
        // Lượt cấp cứu: chữ trả lời trùng hộp cấp cứu ngay dưới, chỉ hiện hộp
        const repeated = blocks.some((b) => b.type === "urgent" && b.message === m.text);
        return (
          <li
            key={`${m.created_at}-${i}`}
            data-role={m.role}
            className={cn("grid gap-2", m.role === "user" ? "justify-items-end pl-8" : "pr-2")}
          >
            {m.text && !repeated && (
              <p
                className={cn(
                  "max-w-full rounded-3xl px-4 py-2.5 text-[15px] leading-relaxed break-words whitespace-pre-wrap",
                  m.role === "user" ? "rounded-br-lg bg-action text-white" : "rounded-bl-lg border bg-card text-ink shadow-card",
                )}
              >
                {m.role === "user"
                  ? m.text
                  : richText(m.text).map((s, j) => (s.bold ? <strong key={j}>{s.text}</strong> : s.text))}
              </p>
            )}
            {blocks.map((b, j) => (
              <BlockView key={j} block={b} onPickSlot={onPickSlot} busy={busy} />
            ))}
          </li>
        );
      })}
    </ol>
  );
}
