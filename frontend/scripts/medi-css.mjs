// CSS của Medi trên trang chủ. Trang chủ nạp bộ kit riêng, không nạp Tailwind: Medi nằm trong Shadow DOM
// (components/home/HomeMedi.tsx) với bản Tailwind dựng riêng từ app/globals.css. Hai chỗ khác với trang app:
// - @property bị bỏ qua trong Shadow DOM: tách ra medi-props.css, nạp vào <head> của trang.
// - biến của :root không tới được bên trong Shadow DOM: cho áp vào cả :host.
// Chạy: npm run medi-css (tự chạy trước dev và build). Kết quả ở public/medi/ (không commit).
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const PROPERTY = /@property\s+[^{]+\{[^}]*\}/g;

export function splitMediCss(raw) {
  const props = (raw.match(PROPERTY) ?? []).join("");
  // Tailwind đã viết ":root,:host" cho biến của theme: chỉ thêm :host ở chỗ còn thiếu
  const main = raw.replace(PROPERTY, "").replace(/:root(?!,:host)/g, ":root,:host");
  return { main, props };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const out = join(root, "public", "medi");
  mkdirSync(out, { recursive: true });
  const raw = join(out, "medi.raw.css");
  const r = spawnSync("npx", ["@tailwindcss/cli", "-i", "app/globals.css", "-o", raw, "--minify"], {
    cwd: root,
    stdio: "inherit",
    shell: process.platform === "win32", // npx là npx.cmd trên Windows
  });
  if (r.status !== 0) process.exit(r.status ?? 1);
  const { main, props } = splitMediCss(readFileSync(raw, "utf8"));
  writeFileSync(join(out, "medi.css"), main);
  writeFileSync(join(out, "medi-props.css"), props);
}
