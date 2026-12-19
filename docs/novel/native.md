# 原生 NovelAI 写作客户端接入教程

如果你使用支持 NovelAI 原生文本协议（`/ai/generate`、`/ai/generate-stream`）的写作客户端或合规个人交互式插件，可直接填写本站根地址接入。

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

1. **请求格式**：原生生成接口必须使用 `Content-Type: application/json`，并在 JSON 中提供合法的 `model` 字段。
2. **上下文长度**：Opus 档位客户端在查询 `/user/subscription` 后会自动解锁 8192 上下文；若手动设置上下文，请勿超过所选模型上限，否则可能返回 `400` 错误。
3. **防重复提交**：如需防止网络抖动导致重复发送，可在请求头附加 `Idempotency-Key`（字母/数字/下划线/短横线，最长 128 字符）。上一条请求未结束前优先返回并发 `429`，结束后重复使用已受理编号返回 `409`。
4. **单条并发与使用规范**：每枚小说密钥同一时间仅受理 1 条小说生成请求，并发提交会立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），请等待当前生成完成后再发起下一次请求；请仅限个人正常手动使用，禁止自动化、脚本调用、无人值守、刷量及转售等行为（触发防滥用将返回 `403 USAGE_RESTRICTED`）。

详细请求头、响应格式与调用示例请参阅 [小说文本 API 文档](/api/text)。
