# API 接口接入总览

本节面向开发者、自写脚本或需要手动对接的第三方客户端，提供星绘补给站全部对外接口的规范说明。

## 一、基础地址（Base URL）

<CopyBox label="通用接口根地址（绘图 / 账号 / 原生小说 / 官方路径 /oa/v1）" text="https://relay.tenshimomone.com" buttonText="📋 复制根地址" />
<CopyBox label="OpenAI 兼容小说接口地址" text="https://relay.tenshimomone.com/v1" buttonText="📋 复制 /v1 地址" />

- 接口协议基于 NovelAI 官方接口规范（参考 [NovelAI API Docs ↗](https://image.novelai.net/docs/doc.json)）与 OpenAI Chat/Completions 兼容协议。
- 所有请求体大小上限为绘图 `32 MiB`、小说文本 `8 MiB`。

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
| `Idempotency-Key` | 可选 | 防重复提交编号（仅限字母、数字、`_`、`-`，最长 128 字符）。同一密钥重复提交相同编号将返回 `HTTP 409` |

### 响应头

| 响应头 | 说明 |
| --- | --- |
| `X-Request-Id` | 本次请求的唯一追踪 ID；遇到异常排查时可提供给客服 |
| `Retry-After` | 返回 `HTTP 429` 时附带的建议重试等待秒数（包含上游限流及免费生成高用量软限制 `GENERATION_RATE_LIMITED`，已通过 CORS 暴露） |

## 四、统一错误响应格式

### 1. 绘图、账号与原生文本接口错误体

```json
{
  "statusCode": 402,
  "message": "Anlas 不足：超出免费范围（需 5，可用 0）",
  "error": "Anlas 不足：超出免费范围（需 5，可用 0）",
  "code": "可选错误码（如 KEY_EXPIRED / UPSTREAM_STAMINA_UNAVAILABLE / GENERATION_RATE_LIMITED / NOVELAI_UNAVAILABLE）",
  "requestId": "a1b2c3d4e5f6g7h8i9"
}
```

### 2. OpenAI 兼容接口（`/v1/*`、`/oa/v1/*`）错误体

为兼容各类 OpenAI SDK，`error` 字段遵循标准对象格式：

```json
{
  "statusCode": 429,
  "message": "小说上游限流，请稍后重试",
  "error": {
    "message": "小说上游限流，请稍后重试",
    "type": "rate_limit_error"
  },
  "requestId": "a1b2c3d4e5f6g7h8i9"
}
```

常见 `error.type` 映射：`401` → `authentication_error`、`403` → `permission_error`、`429` → `rate_limit_error`、其他 `4xx` → `invalid_request_error`、`5xx` → `server_error`。

## 五、全部接口速查目录

| 分类 | 方法与路径 | 允许密钥类型 | 详细文档 |
| --- | --- | :---: | --- |
| **健康检查** | `GET /healthz` | 无需鉴权 | [账号与额度接口 →](/api/account) |
| **账号与额度** | `GET /user/subscription` | 绘图 / 小说 | [账号与额度接口 →](/api/account) |
| **账号兼容** | `GET /ai/user/subscription`、`GET /user/data` | 绘图 | [账号与额度接口 →](/api/account) |
| **图像生成** | `POST /ai/generate-image`、`POST /ai/generate-image-stream` | 绘图 | [绘图与工具接口 →](/api/image) |
| **图像工具** | `POST /ai/encode-vibe`、`POST /ai/upscale`、`POST /ai/augment-image` | 绘图 | [绘图与工具接口 →](/api/image) |
| **标签补全** | `GET /ai/generate-image/suggest-tags` | 绘图 | [绘图与工具接口 →](/api/image) |
| **小说 OpenAI** | `GET /v1/models`、`POST /v1/completions`、`POST /v1/chat/completions`（含 `/oa/v1/*`） | 小说 | [小说文本接口 →](/api/text) |
| **小说原生** | `POST /ai/generate`、`POST /ai/generate-stream` | 小说 | [小说文本接口 →](/api/text) |
