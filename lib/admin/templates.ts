const requirement = `## 需求背景

描述使用场景、遇到的问题和影响范围。

## 目标

说明期望达成的结果和衡量方式。

## 需求范围

- 本次包含
- 本次不包含

## 验收条件

- [ ] 在给定前提下，执行指定操作后得到预期结果。
- [ ] 异常和边界场景有明确的处理方式。`;

export function appendRequirement(content: string) {
  return content ? content + "\n\n" + requirement : requirement;
}
