# 小说文本生成接口

本页所有接口均需要**小说专用 `skr_` 密钥**（小说月卡兑换所得）。小说接口不消耗任何点数与 V5 体力；每枚小说密钥同一时间仅受理 **1 条**生成请求，上一条未结束前并发提交会立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），不再排队；模型列表（`/v1/models`）与订阅查询（`/user/subscription`）不占用生成名额。

## 一、支持路径一览

| 协议风格 | 方法与路径 | 说明 |
| --- | --- | --- |
| **OpenAI 兼容（推荐）** | `GET /v1/models` | 获取可用文本模型列表 |
| **OpenAI 兼容（推荐）** | `POST /v1/chat/completions` | 对话补全（支持 `stream: true`） |
| **OpenAI 兼容（推荐）** | `POST /v1/completions` | 文本续写补全（支持 `stream: true`） |
| **官方 `text.novelai.net` 路径镜像** | `GET /oa/v1/models`<br>`POST /oa/v1/chat/completions`<br>`POST /oa/v1/completions` | 与对应 `/v1/*` 行为完全一致，方便按官方路径拼接的客户端直接填写根地址 |
| **NovelAI 原生文本接口** | `POST /ai/generate` | 原生非流式文本续写 |
| **NovelAI 原生文本接口** | `POST /ai/generate-stream` | 原生 SSE 流式文本续写 |

---

## 二、OpenAI 兼容接口示例

### 1. 查询可用模型列表

```bash
curl -sS https://relay.tenshimomone.com/v1/models \
  -H "Authorization: Bearer skr_你的小说密钥"
```

### 2. 对话补全（`POST /v1/chat/completions`）

```bash
curl -sS -X POST https://relay.tenshimomone.com/v1/chat/completions \
  -H "Authorization: Bearer skr_你的小说密钥" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama-3-erato-v1",
    "messages": [
      { "role": "system", "content": "You are a creative fiction co-writer." },
      { "role": "user", "content": "Write the opening paragraph of a quiet autumn evening in a seaside town." }
    ],
    "max_tokens": 200,
    "temperature": 1.0,
    "stream": true
  }'
```

### 3. 文本补全（`POST /v1/completions`）

```bash
curl -sS -X POST https://relay.tenshimomone.com/v1/completions \
  -H "Authorization: Bearer skr_你的小说密钥" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "llama-3-erato-v1",
    "prompt": "The rain tapped softly against the lantern glass as she stepped into the alley.",
    "max_tokens": 150,
    "stream": false
  }'
```

---

## 三、NovelAI 原生文本接口示例

### 1. 非流式续写（`POST /ai/generate`）

```bash
curl -sS -X POST https://relay.tenshimomone.com/ai/generate \
  -H "Authorization: Bearer skr_你的小说密钥" \
  -H "Content-Type: application/json" \
  -d '{
    "input": "The rain tapped softly against the lantern glass as she stepped into the alley.",
    "model": "llama-3-erato-v1",
    "parameters": {
      "max_length": 120,
      "temperature": 1.0,
      "use_string": true
    }
  }'
```

### 2. 流式续写（`POST /ai/generate-stream`）

请求体结构与 `/ai/generate` 相同，响应为 `Content-Type: text/event-stream; charset=utf-8` 的 SSE 事件流。

---

## 四、请求约束与注意事项

1. **Content-Type 必须为 `application/json`**（否则返回 `HTTP 415`）。
2. **`model` 字段必填**，且须为合法模型标识（建议先调用 `GET /v1/models` 获取当前可用模型 ID）。
3. **支持 `Idempotency-Key`**：可选请求头，避免超时重发产生重复请求。
4. **错误状态码**：
   - `400`：模型名称无效、参数错误或上下文长度超出模型限制；
   - `403`：密钥过期（`KEY_EXPIRED`）、误用了绘图密钥，或触发防滥用限制（`USAGE_RESTRICTED`：「检测到疑似脚本调用或自动化滥用行为，已触发防滥用机制，当前密钥的免费生成功能暂时受限。」，OpenAI 兼容接口同时返回 `error.type: "permission_error"`，响应不含恢复时间与 `Retry-After`）；
   - `429`：本地单密钥并发触发时提示 `请等上一次生成结束后再试。`（并发提交不再排队直接拒绝且不附带 `Retry-After`），上游临时限流时提示 `小说上游限流，请稍后重试`，均不代表封号、不计费。请等待当前生成完成后再提交并关闭自动重试。[查看使用规范与 403 / 429 说明](/guide/faq#rate-limit)
   - `502` / `503`：NovelAI 官方服务维护或故障（`NOVELAI_UNAVAILABLE`）、服务暂时异常或当前模型暂不可用，请稍后重试。
