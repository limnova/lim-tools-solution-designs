import { DocDetail } from "@/components/site/doc-detail";
import { solutions, paymentPlatform } from "@/mocks/documents";

export const metadata = {
  title: paymentPlatform.title,
  description: paymentPlatform.summary,
};

const content = `## 背景

现有支付链路把下单、支付、对账放在同一个服务里。随着渠道从 2 个增加到 9 个，任何一次渠道调整都会牵动整个发布窗口，回滚半径也越来越大。

我们希望在不动业务语义的前提下，把支付能力拆成可以独立演进的模块。

## 目标

- 渠道接入不再依赖主交易服务的发布
- 单渠道故障不影响其他渠道
- 支付结果可追溯，状态流转有唯一事实来源
- 迁移期间新旧链路可以并行

## 方案设计

### 总体结构

交易编排负责推进订单状态，渠道适配层处理各家接口的差异，账务模块根据结果记账。三个模块共用一份支付指令和一份结果定义。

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

同一笔支付可能收到多次通知。下面用四种状态说明页面该展示什么，以及用户可以做什么。

| 状态 | 页面提示 | 用户操作 |
| --- | --- | --- |
| created | 待支付 | 选择渠道 |
| pending | 处理中 | 稍后查看 |
| succeeded | 支付成功 | 查看凭证 |
| failed | 支付失败 | 重新选择渠道 |

### 幂等与重试

用户在弱网下连续点击了两次确认。两次请求携带相同的 \`idempotencyKey\`，页面应显示同一笔支付的处理结果。

> 当渠道尚未返回结果时，页面保留「处理中」的提示，避免用户重复提交。

## 取舍

第一版保留同步的渠道调用，方便及时反馈。对账和通知可以稍后完成，页面只需展示最新确认的支付状态。

## 上线计划

1. 对照历史样例，核对每种渠道的状态映射。
2. 小范围试用，重点观察超时和重复通知的处理结果。
3. 核对首个完整账期的数据，再逐步扩大范围。`;

export default function PaymentPlatformPage() {
  return <DocDetail section={solutions} doc={paymentPlatform} content={content} />;
}
