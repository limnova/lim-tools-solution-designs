# 蓝本的 Codex Skills

从仓库根目录打开 Codex。项目技能保存在 `.agents/skills/`，无需全局安装。日常任务可直接描述需求，也可以在输入框键入 `$` 选择技能。任务分工见 [AGENTS.md](../../AGENTS.md)。

## 调用示例

- `$karpathy-guidelines` 先列出复现步骤和验收条件，再修复搜索框的键盘操作。
- `$clean-code` 审查搜索组件的命名和键盘操作。
- `$refactoring-patterns` 用现有测试保护行为，消除列表页面中的重复布局。
- `$codebase-design` 评估文档展示与示例数据的职责划分。
- `$improve-codebase-architecture` 扫描阅读页面，给出架构改进报告。
- `$supabase-postgres-best-practices` 需要接入数据库时，检查分页查询的索引。
- `$vercel-react-best-practices` 评估详情页的数据获取和渲染性能。
- `$vercel-composition-patterns` 设计可组合的导航组件。
- `$vercel-optimize` 根据部署指标排查 Vercel 成本。需要已登录的 Vercel CLI 53+ 和已关联的项目。

## 版本与维护

| 技能 | 上游固定版本 |
| --- | --- |
| [karpathy-guidelines](karpathy-guidelines/SKILL.md) | [forrestchang/andrej-karpathy-skills · 2c60614](https://github.com/forrestchang/andrej-karpathy-skills/tree/2c606141936f1eeef17fa3043a72095b4765b9c2/skills/karpathy-guidelines) |
| [clean-code](clean-code/SKILL.md)、[refactoring-patterns](refactoring-patterns/SKILL.md) | [wondelai/skills · 436074a](https://github.com/wondelai/skills/tree/436074a61568d7805e94607bdedec4a73784a6da) · [MIT](../licenses/wondelai.txt) |
| [codebase-design](codebase-design/SKILL.md)、[improve-codebase-architecture](improve-codebase-architecture/SKILL.md) | [mattpocock/skills · 26fa27a](https://github.com/mattpocock/skills/tree/26fa27ad68141638ee4bc87a99b37dbca79a13da/skills/engineering) · [MIT](../licenses/mattpocock.txt) |
| [supabase-postgres-best-practices](supabase-postgres-best-practices/SKILL.md) | [supabase-community/supabase-plugin · 016bf5b](https://github.com/supabase-community/supabase-plugin/tree/016bf5b36670f7ad189ca90223513bd10406392d) |
| [vercel-react-best-practices](vercel-react-best-practices/SKILL.md)、[vercel-composition-patterns](vercel-composition-patterns/SKILL.md)、[vercel-optimize](vercel-optimize/SKILL.md) | [vercel-labs/agent-skills · 5a37a63](https://github.com/vercel-labs/agent-skills/tree/5a37a6329fbad3666c3207392a6a7c0110e92efb) |

前五项来自同名公开技能，旧项目没有记录其全局安装版本。后四项沿用仓库原有副本。更新时检查上游差异和许可证，保留引用文件、脚本和目录名，确认目录名与 `SKILL.md` 的 `name` 一致，并同步更新版本链接。

架构扫描仅显式调用。保留 [调用策略](improve-codebase-architecture/agents/openai.yaml) 中的 `allow_implicit_invocation: false`。本项目将架构技能的跨技能调用改为相对链接，并将领域术语梳理和设计追问写入工作流，无需额外安装技能。
