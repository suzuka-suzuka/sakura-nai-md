# 账号与额度查询接口

## 一、查询订阅与剩余额度

```http
GET /user/subscription
Authorization: Bearer skr_...
```

### 兼容路径

为兼容不同第三方绘图客户端的路径习惯，以下两个端点仅对**绘图密钥**开放：

- `GET /ai/user/subscription`：与 `GET /user/subscription` 返回完全相同的 JSON 对象（兼容柏宝绘等插件连接测试）。
- `GET /user/data`：返回 `{ "subscription": <订阅对象> }`（兼容部分桌面端账号刷新逻辑）。

### 绘图密钥响应示例

```json
{
  "tier": 3,
  "active": true,
  "expiresAt": 1798761600,
  "usage": {
    "percent": 25,
    "isNegative": false,
    "purchasedPercent": 0,
    "timeUntilNextPercent": 0
  },
  "trainingStepsLeft": {
    "fixedTrainingStepsLeft": 2000,
    "purchasedTrainingSteps": 0
  },
  "relay": {
    "tier": "member",
    "expiresAt": 1798761600000,
    "balance": 2000,
    "reserved": 0,
    "available": 2000,
    "unit": "Anlas",
    "billing": "local",
    "usageSource": "local",
    "stamina": {
      "capacityPercent": 25,
      "availableImages": 280,
      "availableImagesExact": 280,
      "capacityImages": 280,
      "dailyImages": 40
    }
  }
}
```

#### 关键字段说明

| 字段 | 说明 |
| --- | --- |
| `tier` | `3` 表示会员（Opus 权益，享受小图免费/V5 体力）；`1` 表示普通点数档（非 Opus） |
| `expiresAt` | 密钥到期时间戳（**秒**）；永久密钥省略该字段 |
| `trainingStepsLeft.fixedTrainingStepsLeft` | 当前可用 Anlas 点数余额 |
| `usage.percent` | 当前 V5 体力百分比（剩余不足 1 张时返回 `0`，达到 1 张时向上取整） |
| `relay.expiresAt` | 密钥到期时间戳（**毫秒**） |
| `relay.stamina.availableImagesExact` | 精确可用 V5 体力张数（支持 `0.5` 等小数，方便准确判断 V5 Medium 节约模式剩余次数） |
| `relay.stamina.availableImages` | 向下取整的可用 V5 体力张数 |
| `relay.stamina.capacityImages` / `dailyImages` | 体力槽上限张数 / 每 24 小时恢复张数 |

---

### 小说密钥响应示例

小说专用密钥仅支持调用 `GET /user/subscription`：

```json
{
  "tier": 3,
  "active": true,
  "expiresAt": 1798761600,
  "perks": {
    "contextTokens": 8192
  },
  "trainingStepsLeft": {
    "fixedTrainingStepsLeft": 0,
    "purchasedTrainingSteps": 0
  },
  "relay": {
    "purpose": "text",
    "expiresAt": 1798761600000,
    "billing": "none"
  }
}
```

- 固定返回 `tier: 3` 与 `perks.contextTokens: 8192`，客户端可据此自动启用 Opus 级文本上下文长度。

---

## 二、调用示例

```bash
curl -sS https://relay.tenshimomone.com/user/subscription \
  -H "Authorization: Bearer skr_你的密钥"
```

## 三、健康检查

```http
GET /healthz
```

无需鉴权，正常时返回：

```json
{ "ok": true }
```
