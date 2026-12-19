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
    "usageSource": "local"
  }
}
```

#### 关键字段说明

| 字段 | 说明 |
| --- | --- |
| `tier` | `3` 表示会员（Opus 权益，享受小图免费/V5 体力）；`1` 表示普通点数档（非 Opus） |
| `expiresAt` | 密钥到期时间戳（**秒**）；永久密钥省略该字段 |
| `trainingStepsLeft.fixedTrainingStepsLeft` | 当前可用 Anlas 点数余额 |
| `usage.percent` | 当前 V5 体力百分比（对外体力仅通过官方 `usage` 字段返回；剩余不足 1 张标准体力时返回 `0`，达到 1 张时向上取整） |
| `usage.isNegative` | 当前是否不足 1 张标准 V5 体力（不足时为 `true`；若仍余 `0.5` 张，依然可生成 1 张 V5 Medium 节约模式小图） |
| `relay.expiresAt` | 密钥到期时间戳（**毫秒**；永久密钥为 `null`） |
| `relay.balance` / `reserved` / `available` | Anlas 总余额 / 当前并发预留 / 当前可用余额 |
| `relay.usageSource` | 体力来源：会员为 `"local"`，普通点数档为 `"none"`（不再返回 `relay.stamina`） |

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

## 三、给已有绘图密钥充值点数 {#topup}

```http
POST /api/redeem/topup
Authorization: Bearer skr_...
Content-Type: application/json
```

使用未使用的纯点数兑换码（`体验：100点数` 或 `按量：2k点数包`）给当前有效的普通或会员**绘图密钥**增加点数余额，保留原等级、到期时间、V5 体力及找回方式（月卡、Opus 体验卡与小说卡只能兑换新密钥，不能用于充值；密钥无效、过期、停用或用途不符时不会消耗兑换码）。

### 请求示例

```bash
curl -sS -X POST https://redeem.tenshimomone.com/api/redeem/topup \
  -H "Authorization: Bearer skr_你的原绘图密钥" \
  -H "Content-Type: application/json" \
  -d '{ "code": "CDK-XXXX-XXXX-XXXX" }'
```

### 响应示例

```json
{
  "topUpPoints": 2000,
  "points": 2100,
  "keyPrefix": "skr_xxxx…",
  "expiresAt": 1798761600000
}
```

| 字段 | 说明 |
| --- | --- |
| `topUpPoints` | 本次兑换码实际到账的点数（由服务端按兑换码商品确定） |
| `points` | 充值后扣除当前并发预留的可用 Anlas 余额 |
| `keyPrefix` | 脱敏后的原绘图密钥前缀 |
| `expiresAt` | 原密钥到期时间戳（毫秒；永久密钥为 `null`，充值不延长有效期） |

---

## 四、健康检查

```http
GET /healthz
```

无需鉴权，正常时返回：

```json
{ "ok": true }
```
