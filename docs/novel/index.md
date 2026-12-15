# 小说月卡说明与使用规则

<span class="sk-badge sk-badge-sakura">📖 30 天无限次数</span> <span class="sk-badge sk-badge-green">不扣点数 · 不扣 V5 体力</span>

「小说月卡 · 无限次数」是专门用于 NovelAI 文本续写、故事创作与酒馆角色扮演的独立套餐。

## 一、套餐核心权益

| 项目 | 说明 |
| --- | --- |
| **有效期** | 自兑换成功那一刻起 **30 天** |
| **额度计费** | **30 天不限总次数**，不消耗任何 Anlas 点数或 V5 体力（高用量时按公平使用机制分级降速） |
| **支持模型与上下文** | 支持 NovelAI 官方文本模型（含 Erato 等 Opus 级模型），`/user/subscription` 报告 Opus 档位（`tier: 3`）与 **8192 上下文长度** |
| **支持接入协议** | OpenAI 兼容接口（`/v1/*`）、官方路径接口（`/oa/v1/*`）、NovelAI 原生文本接口（`/ai/generate`、`/ai/generate-stream`） |
| **流式输出** | 完整支持流式输出（OpenAI 接口设置 `stream: true`，原生接口调用 `/ai/generate-stream`） |
| **隐私保护** | 服务端**不留存任何小说正文与对话内容** |

## 二、使用前必读 3 条规则

::: warning 1. 小说密钥与绘图密钥独立鉴权，不可混用
- 兑换「小说月卡」后得到的 `skr_` 密钥为 **小说专用密钥**，只能调用小说文本接口和 `/user/subscription`；
- 不能用小说密钥画图，也不能用绘图密钥写小说（混用会返回 `HTTP 403` 提示需要对应类型的密钥）。
:::

::: info 2. 并发与免费生成软限制
- 每枚小说密钥同一时间执行 **1 条**生成请求，其余请求按顺序排队。
- 小说月卡不限总次数。为降低脚本连续生成导致 NovelAI 封号的风险，本站会在单个周期内免费用量很高时逐级拉长生成间隔。自密钥创建起每满 24 小时恢复正常频率。
- 提前提交会收到 `429 GENERATION_RATE_LIMITED`，不计次、不延长冷却。若提示「上游限流」，则是 NovelAI 暂时限流。请关闭自动重试，按 `Retry-After` 指定的秒数等待后重试。

[查看软限制说明和 NovelAI 官方原推](/guide/plans#rate-limit)
:::

::: tip 3. 网络环境与接入路线
- **网络环境建议**：使用本站服务**最好配备并开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现响应慢、超时或无法连接的情况。
- **用酒馆 SillyTavern 或各类 OpenAI 兼容写作/聊天软件** → 直接看 [酒馆与 OpenAI 兼容端接入](/novel/sillytavern)（最简单，填 `https://relay.tenshimomone.com/v1`）。
- **用 NovelAI 原生写作客户端或脚本** → 查看 [原生写作客户端接入](/novel/native)（填根地址 `https://relay.tenshimomone.com/`）。
:::

## 三、兑换步骤

1. 打开密钥兑换页：
   <CopyBox label="密钥兑换页" text="https://redeem.tenshimomone.com/" href="https://redeem.tenshimomone.com/" linkText="↗ 打开兑换页" buttonText="📋 复制链接" />
2. 粘贴购买的小说月卡 `CDK-` 兑换码、设置一个 **4–64 位找回口令**（如常用暗号或 QQ 号），点击 **兑换**。
3. 复制或点击 **下载凭证 (.txt)** 保存生成的 `skr_` 小说密钥；当前浏览器也会自动留存记录，换设备或遗失时可在兑换页切到 **「找回密钥 / 查余额」** 凭 `CDK-` 兑换码 + 找回口令自助取回（若忘记口令再私信客服提供 `CDK-` 协助）。
