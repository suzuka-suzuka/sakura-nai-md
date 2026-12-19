# 原生 NovelAI 写作客户端接入教程

如果你使用支持 NovelAI 原生文本协议（`/ai/generate`、`/ai/generate-stream`）或官方 `/oa/v1/*` 协议的写作客户端与合规个人交互式插件，可直接填写本站根地址接入。

::: tip 🌟 推荐直接使用免安装的「星绘在线写作网页（Sakura Writer）」
如果你还没有固定使用的本地客户端，或想获得完整的中文 NovelAI Stories 体验（记忆、作者注、设定集、分支历史、写作工具箱、文字冒险与多模型自动适配），可直接打开本站配套写作网页，内置接口地址、选 **Sakura Key** 粘贴 `skr_` 小说密钥即用：

👉 [查看星绘在线写作网页教程](/novel/web) ｜ [直接打开 Sakura Writer ↗](https://writer.tenshimomone.com/)
:::

## 一、核心配置

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **Text API Base URL** | `https://relay.tenshimomone.com/` | 填写根地址即可（无需加 `/v1`） |
| **API Token / Key** | 兑换页获得的**小说专用 `skr_` 密钥** | 只填 `skr_...` 本身，勿加 `Bearer ` |

<CopyBox label="原生文本接口根地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制根地址" />

## 二、支持的原生端点

| 接口路径 | 方法 | 用途 |
| --- | :---: | --- |
| `/user/subscription` | `GET` | 查询订阅档位（固定返回 `tier: 3` Opus 与 `perks.contextTokens: 8192`，供客户端自动解锁 8192 上下文） |
| `/ai/generate` | `POST` | 非流式原生文本续写（返回 JSON） |
| `/ai/generate-stream` | `POST` | 流式原生文本续写（返回 `text/event-stream` SSE 事件流） |
| `/oa/v1/models` | `GET` | 官方 `text.novelai.net` 兼容模型列表 |
| `/oa/v1/completions` | `POST` | 官方 `text.novelai.net` 兼容文本补全 |
| `/oa/v1/chat/completions` | `POST` | 官方 `text.novelai.net` 兼容聊天补全 |

## 三、参数与使用提醒

1. **模型与协议对应**：**GLM-4.6**（`glm-4-6`）与 **Xialong**（`xialong-v1`）使用 `/oa/v1/completions`（或 `/v1/completions`）兼容接口；**Erato**（`llama-3-erato-v1`）与 **Kayra**（`kayra-v1`）使用 `/ai/generate` 或 `/ai/generate-stream` 原生接口（在 [Sakura Writer](/novel/web) 中保持「自动 · 跟随模型」即可自动切换）。
2. **请求格式**：所有文本生成接口必须使用 `Content-Type: application/json`，并在 JSON 中提供合法的 `model` 字段；原生接口同时支持 `use_string: true` 纯文本输入与 Token 序列 Base64 输入。
3. **上下文长度与语音接口**：客户端查询 `/user/subscription` 后可读取 Opus 档位（`tier: 3`）与基础上下文限额；若手动设置上下文，请勿超过所选模型上限，否则可能返回 `400` 错误。本站默认小说接口暂不提供远程语音 `/ai/generate-voice`（在 Sakura Writer 中可直接使用免费的浏览器本地朗读）。
4. **防重复提交**：如需防止网络抖动导致重复发送，可在请求头附加 `Idempotency-Key`（字母/数字/下划线/短横线，最长 128 字符）。上一条请求未结束前优先返回并发 `429`，结束后重复使用已受理编号返回 `409`。
5. **单条并发与使用规范**：每枚小说密钥同一时间仅受理 1 条小说生成请求，并发提交会立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），请等待当前生成完成后再发起下一次请求；请仅限个人正常手动使用，禁止自动化、脚本调用、无人值守、刷量及转售等行为（触发防滥用将返回 `403 USAGE_RESTRICTED`）。

详细请求头、响应格式与调用示例请参阅 [小说文本 API 文档](/api/text)。
