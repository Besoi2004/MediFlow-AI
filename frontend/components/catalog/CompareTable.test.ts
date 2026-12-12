import { describe, expect, it } from "vitest";

import { onlyDifferent } from "./CompareTable";

const row = (item_code: string, included: boolean[]) => ({ item_code, item_name: item_code, category: "lab", included });

describe("onlyDifferent", () => {
  it("bỏ hạng mục gói nào cũng có, giữ hạng mục có gói có gói không", () => {
    const rows = [row("A", [true, true, true]), row("B", [true, false, true]), row("C", [false, true])];
    expect(onlyDifferent(rows).map((r) => r.item_code)).toEqual(["B", "C"]);
  });

  it("mọi hạng mục giống nhau thì không còn hàng nào", () => {
    expect(onlyDifferent([row("A", [true, true])])).toEqual([]);
  });
});
