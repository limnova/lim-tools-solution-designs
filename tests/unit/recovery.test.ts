import { expect, it } from "vitest";
import { workingCopySchema } from "@/lib/admin/validation";

it("accepts unfinished editor text without accepting arbitrary destinations", () => {
  const input = {
    token: crypto.randomUUID(), documentId: null,
    fields: { type: "solution", site: "personal", status: "draft",
      project: "", version: "", phase: "", slug: "", title: "", summary: "", tags: "", content: "##" },
  };
  expect(workingCopySchema.safeParse(input).success).toBe(true);
  expect(workingCopySchema.safeParse({ ...input, documentId: -1 }).success).toBe(false);
  expect(workingCopySchema.safeParse({ ...input, token: "invalid" }).success).toBe(false);
  expect(workingCopySchema.safeParse({ ...input, fields: { ...input.fields, site: "test" } }).success).toBe(false);
});
