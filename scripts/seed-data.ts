import type { DocType } from "@/lib/navigation";
import type { Site } from "@/lib/sites";

export type SeedTag = {
  name: string;
  slug: string;
};

export type SeedDocument = {
  site: Site;
  type: DocType;
  slug: string;
  title: string;
  summary: string;
  tags: string[];
  publishedAt: string;
  meta?: Record<string, string>;
  content: string;
};

export const SEED_TAGS: SeedTag[] = [
  { name: "架构", slug: "architecture" },
  { name: "数据库", slug: "database" },
  { name: "前端", slug: "frontend" },
  { name: "基础设施", slug: "infrastructure" },
];

const paymentPlatform = `## 背景

现有支付链路把下单、支付、对账放在同一个服务里。随着渠道从 2 个增加到 9 个，任何一次渠道调整都会牵动整个发布窗口，回滚半径也越来越大。

我们希望在不动业务语义的前提下，把支付能力拆成可以独立演进的模块。

## 目标

- 渠道接入不再依赖主交易服务的发布
- 单渠道故障不影响其他渠道
- 支付结果可追溯，状态流转有唯一事实来源
- 迁移期间新旧链路可以并行

## 方案设计

### 总体结构

把支付拆成三层：交易编排、渠道适配、账务记账。交易编排只关心业务状态，渠道适配负责协议差异，账务记账异步消费支付结果。

\`\`\`ts
type PaymentCommand = {
  orderId: string;
  channel: "alipay" | "wechat" | "unionpay";
  amount: number;
  idempotencyKey: string;
};

type PaymentResult =
  | { status: "succeeded"; tradeNo: string }
  | { status: "failed"; reason: string }
  | { status: "pending" };
\`\`\`

### 状态流转

支付单只有四个稳定状态，渠道的中间态统一映射到 \`pending\`：

| 状态 | 含义 | 可迁移到 |
| --- | --- | --- |
| created | 已创建，未提交渠道 | pending, closed |
| pending | 渠道处理中 | succeeded, failed, closed |
| succeeded | 支付成功 | refunding |
| failed | 支付失败 | closed |

状态迁移通过数据库条件更新完成，避免并发下的重复推进：

\`\`\`sql
update payments
set status = 'succeeded', trade_no = $2, updated_at = now()
where id = $1 and status = 'pending';
\`\`\`

### 幂等与重试

渠道回调可能重复，也可能乱序。每次回调都带 \`idempotencyKey\`，服务端以支付单维度加锁并记录回调摘要，重复回调直接返回上次结果。

> 重试只发生在“结果未知”的场景。已经明确失败的支付单不会被自动重试，避免把用户已经放弃的订单重新拉起。

## 取舍

1. **没有引入消息队列作为第一版依赖。** 先用数据库 outbox 表 + 定时投递，等吞吐真的上来再换。
2. **渠道适配层保持同步。** 异步化会让超时语义变复杂，第一版只把记账异步化。
3. **旧链路保留一个账期。** 迁移期间双写支付结果，对账任务以旧链路为准，确认无差异后再切主。

## 上线计划

- 第 1 周：创建新表与适配层，影子流量只读
- 第 2 周：灰度 1% 订单走新链路，比对结果
- 第 3 周：放量到 50%，验证回滚脚本
- 第 4 周：全量，旧链路只保留只读查询
`;

const eventDrivenOrders = `## 背景

订单状态变更原本由下单服务同步调用库存、积分、通知三个下游。任意一个下游变慢，用户就要多等几百毫秒；下游失败还会让订单状态卡在中间态。

## 设计

### Outbox 表

业务事务和待发送事件写在同一个事务里，保证“状态变了”和“事件记下来了”要么都成功，要么都失败。

\`\`\`sql
create table order_outbox (
  id bigint generated always as identity primary key,
  aggregate_id text not null,
  event_type text not null,
  payload jsonb not null,
  created_at timestamptz not null default now(),
  published_at timestamptz
);

create index order_outbox_pending_idx
  on order_outbox (created_at)
  where published_at is null;
\`\`\`

### 消费者

投递器按主键顺序扫描未发送事件，调用下游并记录结果。消费端以 \`(aggregate_id, event_type, version)\` 做幂等键。

\`\`\`ts
type OrderEvent = {
  aggregateId: string;
  type: "order.paid" | "order.shipped" | "order.cancelled";
  version: number;
  payload: Record<string, unknown>;
};
\`\`\`

## 取舍

- 第一版不引入 Kafka。outbox 表足够支撑当前的量级，运维成本也低。
- 事件顺序只保证单订单内有序，跨订单不承诺顺序。
- 投递失败进入重试队列，超过 8 次后转人工，不阻塞后续事件。

## 结果

下单接口的 P99 从 480ms 降到 210ms；下游故障不再影响下单，只会延迟通知和积分到账。
`;

const searchService = `## 需求

站内搜索需要支持中文标题、摘要和正文，结果按相关度和发布时间排序。数据量预计在两万篇以内，团队没有专职搜索运维。

## 候选

| 方案 | 优点 | 代价 |
| --- | --- | --- |
| Postgres + pg_trgm | 无额外服务，事务一致，迁移简单 | 中文分词弱，复杂排序要自己写 |
| Meilisearch | 开箱即用，中文支持好，部署轻 | 多一个服务，数据同步要保证 |
| Elasticsearch | 能力最全，生态成熟 | 资源占用和运维成本最高 |

## 结论

第一版用 Postgres + \`pg_trgm\`。两万篇以内、QPS 不高时，ILIKE + trigram 足够，索引也能覆盖模糊匹配。

\`\`\`sql
create extension if not exists pg_trgm;

create index documents_title_trgm_idx
  on documents using gin (title gin_trgm_ops);
\`\`\`

当出现下面任一情况时再迁移到 Meilisearch：

1. 搜索 QPS 持续超过 50
2. 需要同义词、纠错或更细的相关度调权
3. 文档量超过十万

## 取舍

没有为了“以后可能用到”提前引入独立搜索服务。先让数据留在 Postgres 里，迁移路径也写清楚。
`;

const postgresExplain = `## 先看三个数

拿到一条慢查询，先看 \`EXPLAIN (ANALYZE, BUFFERS)\` 里的三组信息：预估行数、实际行数、实际耗时。三者差距大，通常说明统计信息或索引选择有问题。

\`\`\`sql
explain (analyze, buffers)
select id, title
from documents
where status = 'published'
  and published_at > now() - interval '30 days'
order by published_at desc
limit 20;
\`\`\`

## 常见误判

### 只看 cost

cost 是规划器的估算值，不是实际耗时。顺序扫描的 cost 看起来高，但如果表很小，实际可能更快。

### 忽略 rows 偏差

如果 \`rows=10\` 而 \`actual rows=10000\`，说明统计信息过期，先跑 \`analyze\`，再考虑调整查询或索引。

### 忽略 buffers

\`Buffers: shared hit=120 read=840\` 表示大部分数据来自磁盘。缓存命中率低时，先解决访问模式，而不是盲目加索引。

## 一个原则

索引服务于查询模式。先写清楚查询会怎么过滤、怎么排序，再决定索引列的顺序；不要反过来为了“可能有用”堆索引。
`;

const nextCacheComponents = `## 为什么用 use cache

内容站读多写少，页面数据适合缓存。Next.js 16 的 Cache Components 把“缓存什么”显式写出来，比隐式 fetch 缓存更容易推理。

\`\`\`tsx
export async function getDocuments() {
  "use cache";
  cacheLife("hours");
  cacheTag("docs");

  return db.select().from(documents).where(eq(documents.status, "published"));
}
\`\`\`

## 发布后怎么失效

写操作完成后调用 \`updateTag("docs")\`，下一次读取会重新生成缓存。读自己的写入用 \`updateTag\`，允许短暂旧数据的场景用 \`revalidateTag\`。

\`\`\`ts
"use server";

export async function publishDocument(id: number) {
  await db.update(documents).set({ status: "published" }).where(eq(documents.id, id));
  updateTag("docs");
}
\`\`\`

## 和 Suspense 的边界

读取 cookie、headers、searchParams 的组件要放在 \`<Suspense>\` 后面，否则会阻塞静态外壳。管理后台这类本来就不需要秒开的页面，可以直接 \`export const instant = false\`，先让它阻塞，再逐步优化。

## 注意

缓存函数的参数和返回值必须可序列化。数据库返回的 \`Date\` 建议在数据层就转成 ISO 字符串，避免边界处出现意外。
`;

export const SEED_DOCUMENTS: SeedDocument[] = [
  {
    type: "solution",
    site: "personal",
    slug: "payment-platform",
    title: "支付平台重构",
    summary:
      "把交易编排、渠道适配和账务记账拆开，让渠道接入不再牵动主链路发布。",
    tags: ["architecture"],
    publishedAt: "2026-12-01T09:00:00.000Z",
    meta: {
      project: "支付中台",
      version: "v2.0",
      phase: "已落地",
      author: "我",
    },
    content: paymentPlatform,
  },
  {
    type: "solution",
    site: "company",
    slug: "event-driven-orders",
    title: "订单事件化改造",
    summary:
      "用 outbox 和幂等消费把订单状态变更从同步调用里解耦出来。",
    tags: ["architecture", "database"],
    publishedAt: "2026-11-22T09:00:00.000Z",
    meta: {
      project: "订单系统",
      version: "v1.5",
      phase: "已落地",
      author: "我",
    },
    content: eventDrivenOrders,
  },
  {
    type: "solution",
    site: "personal",
    slug: "search-service",
    title: "搜索服务选型",
    summary:
      "在 Postgres、Meilisearch 和 Elasticsearch 之间做的取舍记录。",
    tags: ["infrastructure", "database"],
    publishedAt: "2026-11-12T09:00:00.000Z",
    meta: {
      project: "内容平台",
      version: "v1.0",
      phase: "评审中",
      author: "我",
    },
    content: searchService,
  },
  {
    type: "article",
    site: "personal",
    slug: "reading-postgres-explain",
    title: "读懂 Postgres 执行计划",
    summary:
      "从 cost、rows 和 actual time 三个角度判断一条查询慢在哪里。",
    tags: ["database"],
    publishedAt: "2026-10-28T09:00:00.000Z",
    content: postgresExplain,
  },
  {
    type: "article",
    site: "company",
    slug: "next-cache-components",
    title: "Next.js 缓存组件实践",
    summary:
      "use cache、cacheTag 和 partial prefetching 在真实页面里的组合方式。",
    tags: ["frontend"],
    publishedAt: "2026-10-15T09:00:00.000Z",
    content: nextCacheComponents,
  },
];
