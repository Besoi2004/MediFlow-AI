"use client";

import { useRef } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

import { MediAvatar } from "./MediAvatar";

const STEPS = [
  "Kể mình nghe bạn muốn khám cho ai, khám gì",
  "Chọn gói ưng ý và giờ bạn rảnh",
  "Bấm xác nhận là xong!",
];

// Bảng giới thiệu lần đầu: Esc, bấm ra ngoài và "Bỏ qua" đều là bỏ qua. Việc ghi nhớ đã xem do bên gọi lo.
export function MediIntro({
  open,
  onSkip,
  onContinue,
}: {
  open: boolean;
  onSkip: () => void;
  onContinue: () => void;
}) {
  const continueRef = useRef<HTMLButtonElement>(null);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) onSkip();
      }}
    >
      <DialogContent
        showCloseButton={false}
        initialFocus={continueRef}
        className="w-[calc(100vw-32px)] max-w-[calc(100vw-32px)] sm:max-w-md"
      >
        <div className="medi-pop grid gap-5">
          <div className="flex items-center gap-4">
            <MediAvatar size={64} />
            <DialogTitle className="pr-0 text-xl">
              Chào bạn, mình là Medi đây! 👋
            </DialogTitle>
          </div>
          <DialogDescription>
            Lần đầu ghé MediFlow phải không? Mình sẽ cùng bạn tìm gói khám hợp
            với mình và giữ chỗ luôn, chỉ cần 3 bước nhỏ thôi nè:
          </DialogDescription>
          <ol className="grid gap-3">
            {STEPS.map((step, i) => (
              <li
                key={step}
                className="flex items-center gap-3 text-sm text-foreground"
              >
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand-soft text-sm font-semibold text-brand-deep">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={onSkip}>
              Bỏ qua
            </Button>
            <Button ref={continueRef} onClick={onContinue}>
              Tiếp tục
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
