import { DocDetail } from "@/components/site/doc-detail";
import { articles, readingLayout } from "@/mocks/documents";

export const metadata = {
  title: readingLayout.title,
  description: readingLayout.summary,
};

const content = `## 先确定行宽

在大屏上读一段长文，眼睛需要从行尾回到下一行的开头。一行过长时，很容易读串行。这个页面把正文宽度限制在 \`736px\`，多出来的空间留给两侧导航。

## 让目录跟着屏幕变化

桌面端把章节目录放在右侧，读者滚动时可以看到当前章节。到了手机上，同一组链接移到标题上方，左右滑动就能找到后面的章节。

### 宽表格和代码

正文跟随屏幕收窄，表格和代码块可以在自己的区域里横向滚动。

\`\`\`css
.doc-table-wrap {
  overflow-x: auto;
}
\`\`\`

## 在手机上检查

把窗口缩到手机的宽度，点击最后一节，再回到顶部。目录要能点到，标题要完整露出，长代码也应当可以复制。`;

export default function ReadingLayoutPage() {
  return <DocDetail section={articles} doc={readingLayout} content={content} />;
}
