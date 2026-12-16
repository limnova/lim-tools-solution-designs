import { DocDetail } from "@/components/site/doc-detail";
import { solutions, searchService } from "@/mocks/documents";

export const metadata = {
  title: searchService.title,
  description: searchService.summary,
};

const content = `## 使用场景

读者通常只记得标题里的几个字，或者一段代码中出现的术语。我们用「排版」「执行计划」和 \`TypeScript\` 这三个词，观察搜索结果是否容易辨认。

## 候选方案

| 方案 | 适合的场景 | 维护工作 |
| --- | --- | --- |
| 浏览器内筛选 | 少量静态文档 | 随页面更新数据 |
| Postgres | 已使用关系数据库的内容站 | 维护查询和索引 |
| 独立搜索服务 | 需要纠错、同义词和排序调优 | 同步文档与索引 |

## 选择

这组示例只有四篇文档。打开搜索框后，在浏览器内匹配标题、摘要和标签就够了。

> 试试按下 \`Ctrl K\` 或 \`⌘ K\`，输入「前端」，再用回车打开文章。`;

export default function SearchServicePage() {
  return <DocDetail section={solutions} doc={searchService} content={content} />;
}
