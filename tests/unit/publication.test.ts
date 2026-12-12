import { expect, it } from "vitest";
import { reviewWarnings } from "@/lib/admin/publication";

it("flags review topics without copying sensitive values into alerts", () => {
  expect(reviewWarnings({
    site: "personal", type: "article", title: "示例", slug: "demo", summary: "token: example",
    content: "![截图](https://example.org/image.png) name@example.org",
  })).toEqual(["可能包含凭据", "可能包含联系方式", "检查图片和截图", "核对外部地址"]);
});
