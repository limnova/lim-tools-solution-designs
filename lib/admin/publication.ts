import type { DocType } from "@/lib/navigation";
import type { Site } from "@/lib/sites";

export type ReviewItem = {
  id?: number;
  title: string;
  type: DocType;
  site: Site;
  slug: string;
  summary: string;
  content: string;
};

export type BatchReview = { items: ReviewItem[]; signature: string };

export function reviewWarnings({ title, summary, content }: ReviewItem) {
  const text = [title, summary, content].join("\n");
  const warnings = [];
  if (/\b(?:password|api[_-]?key|token|secret|authorization)\s*[:=]|(?:密码|密钥)\s*[:：=]/i.test(text))
    warnings.push("可能包含凭据");
  if (/[\w.+-]+@[\w.-]+\.[a-z]{2,}|\b1[3-9]\d{9}\b/i.test(text))
    warnings.push("可能包含联系方式");
  if (/!\[|<img\b/i.test(content)) warnings.push("检查图片和截图");
  if (/https?:\/\//i.test(content)) warnings.push("核对外部地址");
  return warnings;
}
