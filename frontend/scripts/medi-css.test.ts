import { expect, it } from "vitest";

import { CLI_ARGS, splitMediCss } from "./medi-css.mjs";

it("tách @property và cho :root áp vào :host", () => {
  const raw = '@property --tw-x{syntax:"*";inherits:false}:root{--brand:#0f766e}.a{color:red}@property --tw-y{syntax:"*";inherits:false}';
  const { main, props } = splitMediCss(raw);
  expect(props).toBe('@property --tw-x{syntax:"*";inherits:false}@property --tw-y{syntax:"*";inherits:false}');
  expect(main).toBe(":root,:host{--brand:#0f766e}.a{color:red}");
});

it("không thêm :host lần nữa vào chỗ Tailwind đã viết :root,:host", () => {
  expect(splitMediCss("@layer theme{:root,:host{--x:1}}").main).toBe("@layer theme{:root,:host{--x:1}}");
});

it("gọi Tailwind CLI bằng đường dẫn tương đối: thư mục repo có dấu cách vẫn chạy (shell trên Windows)", () => {
  const out = CLI_ARGS[CLI_ARGS.indexOf("-o") + 1];
  expect(out).toBe("public/medi/medi.raw.css");
  expect(CLI_ARGS.every((a) => !/^([A-Za-z]:)?[\/]/.test(a) && !a.includes(" "))).toBe(true);
});
