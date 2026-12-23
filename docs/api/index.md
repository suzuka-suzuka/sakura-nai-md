# API 接口接入总览

本节面向开发者或需要手动对接的第三方客户端与个人交互式工具，提供星绘补给站全部对外接口的规范说明。

## 一、基础地址（Base URL）

<CopyBox label="通用接口根地址（绘图 / 账号 / 原生小说 / 官方路径 /oa/v1）" text="https://relay.tenshimomone.com" buttonText="📋 复制根地址" />
<CopyBox label="OpenAI 兼容小说接口地址" text="https://relay.tenshimomone.com/v1" buttonText="📋 复制 /v1 地址" />

- 接口协议基于 NovelAI 官方接口规范（参考 [NovelAI API Docs ↗](https://image.novelai.net/docs/doc.json)）与 OpenAI Chat/Completions 兼容协议。
- 所有请求体大小上限为绘图 `32 MiB`、小说文本 `8 MiB`。
- **单密钥并发限制与使用规范**：每枚 `skr_` 密钥同一时间仅受理 **1 个**生成请求（涵盖绘图、流式绘图、Vibe 编码、放大、图像工具与小说生成）。上一条请求未结束前，同一密钥的新生成请求**不会排队**，而是立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），不转发、不扣费；订阅、模型列表与标签补全等查询接口不占用生成名额。接口仅限个人正常手动交互式使用，禁止自动化、脚本调用、无人值守、刷量及转售等行为，触发防滥用机制会返回 `HTTP 403`（`USAGE_RESTRICTED`）（详见 [使用规范与 403 / 429 说明](/guide/faq#rate-limit)）。

## 二、鉴权规范

除 `/healthz` 外，所有业务接口均需在 HTTP 请求头中携带兑换获得的 `skr_` 密钥：

```http
Authorization: Bearer skr_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

::: warning 密钥用途隔离
- **绘图密钥（`image`）**：可调用 `/user/subscription`、`/ai/user/subscription`、`/user/data`、标签补全及所有绘图/图像工具接口；**不可调用小说文本接口**。
- **小说密钥（`text`）**：可调用 `/user/subscription` 与所有小说文本接口（`/v1/*`、`/oa/v1/*`、`/ai/generate*`）；**不可调用绘图接口或 `/user/data`**。
- 混用密钥将返回 `HTTP 403`。
:::

## 三、常用请求头与响应头

### 请求头

| 请求头 | 是否必填 | 说明 |
| --- | :---: | --- |
| `Authorization` | 必填 | `Bearer skr_...` |
| `Content-Type` | `POST` 必填 | `application/json`；绘图与图像工具接口另支持 `multipart/form-data` |
| `Accept` | 可选 | 非流式绘图建议 `application/zip, application/json`；流式 SSE 建议 `text/event-stream` |
| `Idempotency-Key` | 可选 | 防重复提交编号（仅限字母、数字、`_`、`-`，最长 128 字符）。上一条生成请求未结束前优先返回并发 `HTTP 429`；结束后同一密钥重复提交相同编号将返回 `HTTP 409` |

### 响应头

| 响应头 | 说明 |
| --- | --- |
| `X-Request-Id` | 本次请求的唯一追踪 ID；遇到异常排查时可提供给客服 |
| `Retry-After` | 部分上游限流 `HTTP 429` 响应附带的建议重试等待秒数，已通过 CORS 暴露（单密钥并发锁「请等上一次生成结束后再试。」与防滥用限制 `403 USAGE_RESTRICTED` 均不附带此头） |

## 四、统一错误响应格式

### 1. 绘图、账号与原生文本接口错误体

```json
{
  "statusCode": 402,
  "message": "Anlas 不足：超出免费范围（需 5，可用 0）",
  "error": "Anlas 不足：超出免费范围（需 5，可用 0）",
  "code": "可选错误码（如 KEY_EXPIRED / USAGE_RESTRICTED / UPSTREAM_STAMINA_UNAVAILABLE / NOVELAI_UNAVAILABLE）",
  "requestId": "a1b2c3d4e5f6g7h8i9"
}
```

### 2. OpenAI 兼容接口（`/v1/*`、`/oa/v1/*`）错误体

为兼容各类 OpenAI SDK，`error` 字段遵循标准对象格式：

```json
{
  "statusCode": 429,
  "message": "请等上一次生成结束后再试。",
  "error": {
    "message": "请等上一次生成结束后再试。",
    "type": "rate_limit_error"
  }
}
```

常见 `error.type` 映射：`401` → `authentication_error`、`403` → `permission_error`、`429` → `rate_limit_error`、其他 `4xx` → `invalid_request_error`、`5xx` → `server_error`。

### 3. 单密钥并发 `HTTP 429` 响应格式

同一密钥已有未完成的生成请求时，新提交会立即返回 `HTTP 429`，不排队、不扣费且不附带 `Retry-After`（响应头仍提供 `X-Request-Id`）：

- **绘图 / 原生小说接口**：`{"statusCode": 429, "message": "请等上一次生成结束后再试。"}`
- **OpenAI 兼容接口（`/v1/*`、`/oa/v1/*`）**：`{"statusCode": 429, "message": "请等上一次生成结束后再试。", "error": {"message": "请等上一次生成结束后再试。", "type": "rate_limit_error"}}`

### 4. 防滥用限制 `HTTP 403`（`USAGE_RESTRICTED`）响应格式

同一密钥首次触发时提示“当前密钥的免费生成功能暂时受限”，恢复后再次触发时提示“当前密钥的免费生成功能已封禁”。以下示例为封禁时的响应。两种情况均立即返回 `HTTP 403` 与错误码 `USAGE_RESTRICTED`，不转发上游、不扣点、不扣 V5 体力，且响应不包含具体次数或 `Retry-After`（响应头仍提供 `X-Request-Id`；消耗点数或 V5 体力的请求不受此限制影响）：

- **绘图 / 原生小说接口**：
  ```json
  {
    "statusCode": 403,
    "message": "检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能已封禁。",
    "error": "检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能已封禁。",
    "code": "USAGE_RESTRICTED",
    "requestId": "a1b2c3d4e5f6g7h8i9"
  }
  ```
- **OpenAI 兼容接口（`/v1/*`、`/oa/v1/*`）**：
  ```json
  {
    "statusCode": 403,
    "message": "检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能已封禁。",
    "error": {
      "message": "检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能已封禁。",
      "type": "permission_error",
      "code": "USAGE_RESTRICTED"
    },
    "code": "USAGE_RESTRICTED",
    "requestId": "a1b2c3d4e5f6g7h8i9"
  }
  ```

## 五、全部接口速查目录

| 分类 | 方法与路径 | 允许密钥类型 | 详细文档 |
| --- | --- | :---: | --- |
| **健康检查** | `GET /healthz` | 无需鉴权 | [账号与额度接口 →](/api/account) |
| **账号与额度** | `GET /user/subscription` | 绘图 / 小说 | [账号与额度接口 →](/api/account) |
| **账号兼容** | `GET /ai/user/subscription`、`GET /user/data` | 绘图 | [账号与额度接口 →](/api/account) |
| **点数充值** | `POST /api/redeem/topup` | 绘图 | [账号与额度接口 →](/api/account#topup) |
| **图像生成** | `POST /ai/generate-image`、`POST /ai/generate-image-stream` | 绘图 | [绘图与工具接口 →](/api/image) |
| **图像工具** | `POST /ai/encode-vibe`、`POST /ai/upscale`、`POST /ai/augment-image` | 绘图 | [绘图与工具接口 →](/api/image) |
| **标签补全** | `GET /ai/generate-image/suggest-tags` | 绘图 | [绘图与工具接口 →](/api/image) |
| **小说 OpenAI** | `GET /v1/models`、`POST /v1/completions`、`POST /v1/chat/completions`（含 `/oa/v1/*`） | 小说 | [小说文本接口 →](/api/text) |
| **小说原生** | `POST /ai/generate`、`POST /ai/generate-stream` | 小说 | [小说文本接口 →](/api/text) |
