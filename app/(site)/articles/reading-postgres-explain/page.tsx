import { DocDetail } from "@/components/site/doc-detail";
import { articles, postgresExplain } from "@/mocks/documents";

export const metadata = {
  title: postgresExplain.title,
  description: postgresExplain.summary,
};

const content = `## 先看执行时间

一份执行计划可能有几十行。先在末尾找到 \`Execution Time\`，再回头看最耗时的几个节点。下面是一段简化的示例输出。

\`\`\`plaintext
Limit  (actual time=0.052..0.086 rows=20 loops=1)
  -> Index Scan  (actual time=0.050..0.081 rows=20 loops=1)
Planning Time: 0.310 ms
Execution Time: 0.114 ms
\`\`\`

## 读懂一行

- **actual time** 记录节点返回第一行和最后一行时的耗时。
- **rows** 表示每次执行平均输出的行数。
- **loops** 表示节点执行了几次。

## 保留对照

记下样本规模、筛选条件和当时的执行计划。下一次比较同一条查询时，先核对这些条件，再看耗时的变化。`;

export default function PostgresExplainPage() {
  return <DocDetail section={articles} doc={postgresExplain} content={content} />;
}
