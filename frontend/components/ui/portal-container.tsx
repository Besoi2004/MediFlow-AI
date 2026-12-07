"use client";

import { createContext } from "react";

// Nơi hộp thoại (Dialog, Sheet) gắn vào. null: document.body như thường. Trang chủ đặt Medi trong Shadow DOM
// (components/home/HomeMedi.tsx) nên hộp thoại phải gắn vào bên trong đó thì mới có CSS của Medi.
export const PortalContainer = createContext<HTMLElement | null>(null);
