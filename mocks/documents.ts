export type MockDocument = {
  href: string;
  title: string;
  summary: string;
  tag: string;
  date: string;
};

export const paymentPlatform: MockDocument = {
  href: "/solutions/payment-platform",
  title: "支付平台重构",
  summary: "把交易编排、渠道适配和账务记账拆开，让渠道接入不再牵动主链路发布。",
  tag: "架构",
  date: "2026-12-01",
};

export const searchService: MockDocument = {
  href: "/solutions/search-service",
  title: "搜索服务选型",
  summary: "从中文搜索、部署和维护成本三个角度，比较几种站内搜索方案。",
  tag: "基础设施",
  date: "2026-11-12",
};

export const postgresExplain: MockDocument = {
  href: "/articles/reading-postgres-explain",
  title: "读懂 Postgres 执行计划",
  summary: "从预估行数、实际行数和耗时入手，读懂一次查询的执行过程。",
  tag: "数据库",
  date: "2026-10-28",
};

export const readingLayout: MockDocument = {
  href: "/articles/reading-layout",
  title: "长文阅读页的排版笔记",
  summary: "从一行能放多少字开始，安排正文、目录和窄屏下的代码块。",
  tag: "前端",
  date: "2026-10-15",
};

export const solutions = {
  href: "/solutions",
  title: "技术方案",
  description: "从问题背景写到上线计划，记录设计过程中考虑过的选择和取舍。",
  docs: [paymentPlatform, searchService],
};

export const articles = {
  href: "/articles",
  title: "文章",
  description: "记录工程实践、排查过程和阅读笔记。",
  docs: [postgresExplain, readingLayout],
};

export const sections = [solutions, articles];
export type MockSection = (typeof sections)[number];
