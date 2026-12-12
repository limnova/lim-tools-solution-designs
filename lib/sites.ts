import type { DocType } from "./navigation";

export const SITE_IDS = ["personal", "company"] as const;
export type Site = (typeof SITE_IDS)[number];

export const siteNames = { personal: "个人站", company: "公司站" };

function origin(value: string) {
  const url = new URL(value);
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.username || url.password || url.pathname !== "/" || url.search || url.hash
  ) {
    throw new Error("站点地址只允许填写 HTTP(S) 协议、域名和可选端口。");
  }
  return url.origin;
}

export const siteOrigins = {
  personal: origin(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  company: origin(
    process.env.NEXT_PUBLIC_COMPANY_SITE_URL || "http://company.localhost:3000",
  ),
};

const personalHost = new URL(siteOrigins.personal).hostname;
const companyHost = new URL(siteOrigins.company).hostname;
if (personalHost === companyHost) {
  throw new Error("个人站和公司站必须配置不同的域名。");
}

export function resolveSite(host: string | null): Site | undefined {
  const name = host?.toLowerCase().replace(/:\d+$/, "").replace(/\.$/, "");
  if (name === companyHost) return "company";
  if (name === personalHost) return "personal";
  if (personalHost === "localhost" && (name === "127.0.0.1" || name === "[::1]"))
    return "personal";
}

export function publicDocumentUrl(doc: { site: Site; type: DocType; slug: string }) {
  const collection = doc.type === "solution" ? "solutions" : "articles";
  return `${siteOrigins[doc.site]}/${collection}/${doc.slug}`;
}
