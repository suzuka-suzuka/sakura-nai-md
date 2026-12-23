# 绘图与图像工具接口

本页所有接口均需要**绘图专用 `skr_` 密钥**。

## 一、支持的模型 ID 白名单

| 模型系列 | 文生图 / 图生图模型 ID | 局部重绘（`action: "infill"`）模型 ID |
| --- | --- | --- |
| **V5 Full（标准 High）** | `nai-diffusion-5-full` | `nai-diffusion-5-full-inpainting` |
| **V5 Full Medium（节约模式）** | `nai-diffusion-5-full-medium` | `nai-diffusion-5-full-medium-inpainting` |
| **V5 Curated** | `nai-diffusion-5-curated` | — |
| **V4.5 Full** | `nai-diffusion-4-5-full` | `nai-diffusion-4-5-full-inpainting` |
| **V4.5 Curated** | `nai-diffusion-4-5-curated` | `nai-diffusion-4-5-curated-inpainting` |
| **V4 Full** | `nai-diffusion-4-full` | `nai-diffusion-4-full-inpainting` |
| **V4 Curated** | `nai-diffusion-4-curated-preview` | `nai-diffusion-4-curated-inpainting` |
| **V3 / Furry V3** | `nai-diffusion-3`、`nai-diffusion-furry-3` | `nai-diffusion-3-inpainting`、`nai-diffusion-furry-3-inpainting` |

---

## 二、图像生成（非流式 & 流式）

- **非流式生成**：`POST /ai/generate-image`（通常返回 `application/zip` 图片压缩包或 JSON）
- **流式生成**：`POST /ai/generate-image-stream`

### 1. 请求体格式（双格式支持）

1. **`Content-Type: application/json`**：标准 NovelAI JSON 请求体（图片、蒙版、参考图使用 Base64 编码）。
2. **`Content-Type: multipart/form-data`**：兼容 Aaalice NAI Launcher 等客户端，将 JSON 参数放在 `request` 分块，原始图片/蒙版/参考图作为二进制文件分块提交。

### 2. 流式响应格式（`parameters.stream`）

| `parameters.stream` 值 | 响应 Content-Type | 说明 |
| --- | --- | --- |
| `"sse"` 或省略 | `text/event-stream` | 标准 SSE 事件流，包含中间预览帧与最终 `final` 图片事件 |
| `"msgpack"` | `application/x-msgpack` / `application/octet-stream` | NovelAI 原生 MessagePack 二进制流（4 字节大端帧长前缀 + MessagePack 载荷） |

### 3. 核心参数约束

- `action`：必须为 `"generate"`、`"img2img"` 或 `"infill"`。
- `parameters.width` / `height`：均为 `64` 的正整数倍（最小 `64`），且 `width × height ≤ 3,145,728`（单边不再硬限 `2048`，例如普通增强可提交 `1024×3072`）。
- `parameters.steps`：`1 ~ 50`（使用 `nai-diffusion-5-full-medium` 时自动锁定为 `14` 步与 `k_euler_ancestral`、Guidance Rescale `0`，并使用官方 Heavy 负向预设）。
- `parameters.n_samples`：`1 ~ 8`。
- 单张基础消耗上限：`≤ 140 Anlas`。
- **互斥与禁用项**：
  - 不支持生图内嵌 `parameters.upscale`（请改用独立 `/ai/upscale`）；
  - `parameters.sm_dyn: true`（动态 SMEA）：仅支持 V3 / Furry V3（`nai-diffusion-3`、`nai-diffusion-furry-3`）的 `generate`、`img2img` 与 `infill`，须同时开启 `parameters.sm: true`，且不支持 `ddim` / `ddim_v3` 采样器；**仅文生图 `generate` 按 SMEA（×1.2）/ DYN（×1.4）加价**，图生图与重绘不加价（Opus 会员小图仍减免首张）；
  - 精准参考（`director_reference_images`）：支持 **V4.5**（`generate`、`img2img`、`infill`）以及 **V5 Full High / V5 Curated**（仅 `generate`、`img2img`，V5 重绘不支持）；**V5 Full Medium 不支持精准参考**（携带会在本地返回 `HTTP 400`）；
  - Vibe（`reference_image_multiple`）：不支持 V5；局部重绘（`infill`）的 Vibe 仅支持 V3 / Furry V3（不另收费，V4 / V4.5 重绘不支持）；
  - 精准参考与 Vibe **不可同时出现**；
  - `upscaled_enhance: true`（V5 Max 增强）：仅支持 V5 的 `img2img`，请求保留原图尺寸，计费与 Opus 免费规格判断按官网「计费尺寸」计算（原图宽高按 16 向下取整后 ×2，超 3,145,728 px 等比缩回并按 32 取整；计费尺寸 ≤ 1,048,576 px 且步数 ≤ 28 时仍享会员体力/免费规格）；
  - `skip_cfg_above_sigma`（Variety+）不支持 V5；
  - `infill` 必须提供 `mask` 且原图与蒙版实际尺寸须与 `width × height` 完全一致。
- **单密钥并发限制与使用规范**：每枚绘图密钥同一时间仅受理 **1 个**生成请求（含文生图/图生图/重绘、流式生成、Vibe 编码、独立放大与图像工具），上一条请求未完成时新提交会立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），不排队且不扣费；订阅与标签补全查询不占用生成名额。接口仅限个人正常手动使用，禁止自动化、脚本调用、无人值守、刷量及转售等行为，首次触发防滥用机制时，该密钥的免费生成功能暂时受限，恢复后再次触发将被封禁，接口返回 `HTTP 403`（`USAGE_RESTRICTED`）。被拒请求不扣费，扣点或扣 V5 体力的请求不受影响，详见 [使用规范与 403 / 429 说明](/guide/faq#rate-limit)。

### 4. `curl` 调用示例（非流式文生图）

```bash
curl -sS -X POST https://relay.tenshimomone.com/ai/generate-image \
  -H "Authorization: Bearer skr_你的绘图密钥" \
  -H "Content-Type: application/json" \
  -H "Accept: application/zip" \
  -d '{
    "input": "1girl, solo, silver hair, cherry blossoms, dusk, masterpiece",
    "model": "nai-diffusion-5-full",
    "action": "generate",
    "parameters": {
      "width": 832,
      "height": 1216,
      "steps": 28,
      "scale": 5,
      "sampler": "k_euler_ancestral",
      "n_samples": 1,
      "negative_prompt": "lowres, bad anatomy, text, watermark"
    }
  }' \
  --output output.zip
```

---

## 三、Vibe 编码接口

```http
POST /ai/encode-vibe
Authorization: Bearer skr_...
Content-Type: application/json (或 multipart/form-data)
```

- 仅支持 **V4 / V4.5** 系列模型（`model` 以 `nai-diffusion-4` 开头）。
- 每次编码固定消耗 **2 Anlas**；编码后的结果可在后续生图中反复复用，不再重复扣编码费。

```json
{
  "image": "<Base64 图片数据>",
  "information_extracted": 1,
  "model": "nai-diffusion-4-5-full"
}
```

---

## 四、独立图片放大接口

```http
POST /ai/upscale
Authorization: Bearer skr_...
Content-Type: application/json (或 multipart/form-data)
```

- `model` 必须为 `nai-diffusion-5-curated`。
- 输入图片最大支持 `3,145,728` 像素；所有等级（含 Opus 会员）均按读取到的图片实际像素面积收取 1～4 Anlas（`≤ 1,048,576` 像素为 1 Anlas，不消耗 V5 体力）。

```json
{
  "image": "<Base64 图片数据>",
  "model": "nai-diffusion-5-curated",
  "scale": 4
}
```

---

## 五、图像工具接口（Director Tools）

```http
POST /ai/augment-image
Authorization: Bearer skr_...
Content-Type: application/json (或 multipart/form-data)
```

- `req_type` 支持：`"lineart"`、`"sketch"`、`"bg-removal"`、`"declutter"`、`"colorize"`、`"emotion"`。
- `width` / `height` 必须与实际图片尺寸完全一致，范围 `64 ~ 4096`，且 `width × height ≤ 3,145,728`。
- 计费面积对齐官网规则（不足 `1,048,576` 像素先等比放大并向下取整）；除 `bg-removal` 必扣点数外，其余 5 项在 Opus 会员 `≤ 1,048,576` 像素时免费。

---

## 六、标签补全查询

```http
GET /ai/generate-image/suggest-tags?model=nai-diffusion-4-5-full&prompt=silver
Authorization: Bearer skr_...
```

用于前端或客户端获取 Danbooru 标签补全建议，不扣点数与体力。
