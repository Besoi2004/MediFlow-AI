import { useId } from "react";

import { cn } from "cn";

// Medi: giọt nước xanh ngọc có chữ thập y tế (kiểu B đã chọn). Chỉ để trang trí nên ẩn với trình đọc màn hình.
export function MediAvatar({ size = 32, animated = true, className }: { size?: number; animated?: boolean; className?: string }) {
  const gradient = useId();
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 110 110"
      className={cn("shrink-0", animated && "medi-bob", className)}
    >
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5eead4" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <path d="M55 8 C78 36 92 52 92 70 A37 37 0 0 1 18 70 C18 52 32 36 55 8Z" fill={`url(#${gradient})`} />
      <ellipse className={animated ? "medi-blink" : undefined} cx="42" cy="66" rx="5" ry="7" fill="#0b3b36" />
      <ellipse className={animated ? "medi-blink" : undefined} cx="68" cy="66" rx="5" ry="7" fill="#0b3b36" />
      <path d="M44 82 Q55 91 66 82" stroke="#0b3b36" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="80" r="5" fill="#fda4af" opacity=".7" />
      <circle cx="76" cy="80" r="5" fill="#fda4af" opacity=".7" />
      <rect x="50" y="30" width="10" height="24" rx="3" fill="#fff" />
      <rect x="43" y="37" width="24" height="10" rx="3" fill="#fff" />
    </svg>
  );
}
