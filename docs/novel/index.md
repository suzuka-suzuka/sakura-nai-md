# 小说月卡说明与接入选型

<span class="sk-badge sk-badge-sakura">📖 30 天无限次数</span> <span class="sk-badge sk-badge-green">不扣点数 · 不扣 V5 体力</span>

「小说月卡 · 无限次数」是专门用于 NovelAI 文本续写、长篇故事创作、文字冒险与酒馆角色扮演的独立套餐，提供**配套免安装中文写作网页（Sakura Writer）**，同时支持酒馆 SillyTavern 与各类 OpenAI / NovelAI 原生客户端接入。

## 一、套餐核心权益

| 项目 | 说明 |
| --- | --- |
| **有效期** | 自兑换成功那一刻起 **30 天** |
| **额度计费** | **30 天不限总次数**，不消耗任何 Anlas 点数或 V5 体力 |
| **支持模型与上下文** | 支持 NovelAI 官方文本模型（**GLM-4.6、Xialong、Erato、Kayra** 等 Opus 级模型），`/user/subscription` 报告 Opus 档位（`tier: 3`）与 8192 基础上下文限额（实际可用模型与上下文长度以所选模型及接口支持为准） |
| **支持接入方式** | **星绘在线写作网页（Sakura Writer）**、OpenAI 兼容接口（`/v1/*`）、官方路径接口（`/oa/v1/*`）、NovelAI 原生文本接口（`/ai/generate`、`/ai/generate-stream`） |
| **流式输出** | 完整支持流式输出（OpenAI 接口设置 `stream: true`，原生接口调用 `/ai/generate-stream`） |
| **隐私保护** | 服务端**不留存任何小说正文与对话内容** |

## 二、5 秒选对你的小说写作工具

兑换到小说专用 `skr_` 密钥后，只需挑 **1 种**最符合自己习惯的方式即可开始写作：

| 接入方式 | 适合人群 | 特点与亮点 | 教程入口 |
| --- | --- | --- | --- |
| **🌐 星绘在线写作网页（Sakura Writer）** | **写小说/玩文字冒险首选、全平台通用** | **免安装、打开即写**，内置星绘地址选 Sakura Key 即连；完整中文 NovelAI Stories 体验，支持 GLM-4.6 / Xialong / Erato / Kayra、记忆、作者注、设定集、分支历史、写作工具箱与本地备份 | [查看在线写作教程 →](/novel/web) |
| **🍺 酒馆 SillyTavern / OpenAI 兼容端** | 角色扮演玩家、Cherry Studio / ChatBox 等用户 | 填 `https://relay.tenshimomone.com/v1` + 小说 `skr_` 密钥，支持聊天补全与文本补全，可与酒馆画图插件共存 | [查看酒馆接入教程 →](/novel/sillytavern) |
| **🔌 其他原生 NovelAI 写作客户端** | 已有惯用原生协议客户端或合规插件的用户 | 填根地址 `https://relay.tenshimomone.com/`，兼容 `/ai/generate*` 与 `/oa/v1/*` | [查看原生接入教程 →](/novel/native) |

<CopyBox label="星绘在线写作网页（Sakura Writer · 免安装即用）" text="https://writer.tenshimomone.com/" href="https://writer.tenshimomone.com/" linkText="↗ 打开写作网页" buttonText="📋 复制网址" />

## 三、使用前必读 3 条规则

::: warning 1. 小说密钥与绘图密钥独立鉴权，不可混用
- 兑换「小说月卡」后得到的 `skr_` 密钥为 **小说专用密钥**，只能调用小说文本接口和 `/user/subscription`；
- 不能用小说密钥画图，也不能用绘图密钥写小说（混用会返回 `HTTP 403` 提示需要对应类型的密钥）。
:::

::: info 2. 并发限制与使用规范
- 本站与 NovelAI 官方一样限制并发：每枚小说密钥同一时间仅受理 **1 条**生成请求。上一条请求未结束前，新发起的生成请求**不会排队**，而是立即返回 `HTTP 429`（`请等上一次生成结束后再试。`），不转发、不计费；模型列表与订阅查询不占用生成名额。
- 个人正常手动写作、对话与角色扮演可放心使用；为遵守 NovelAI 官方条款并保障线路稳定，**禁止自动化生成、脚本调用、无人值守挂机、刷量及转售等滥用行为**，首次触发防滥用机制时，该密钥的免费生成功能暂时受限，恢复后再次触发将被封禁，接口返回 `HTTP 403`（`USAGE_RESTRICTED`）。
- 遇到 `429` 不代表封号且不计费，等待当前任务结束后再试并关闭自动重试即可。

[查看使用规范、403 / 429 说明与 NovelAI 官方原推](/guide/faq#rate-limit)
:::

::: tip 3. 网络环境与接入路线
- **网络环境建议**：使用本站服务**最好配备并开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现响应慢、超时或无法连接的情况。
- **想免安装直接在网页写小说 / 玩文字冒险（最推荐）** → 直接打开 [星绘在线写作网页（Sakura Writer）](/novel/web)（内置中转地址，选 **Sakura Key** 填密钥即用）。
- **用酒馆 SillyTavern 或各类 OpenAI 兼容写作/聊天软件** → 看 [酒馆与 OpenAI 兼容端接入](/novel/sillytavern)（填 `https://relay.tenshimomone.com/v1`）。
- **用其他 NovelAI 原生写作客户端或合规插件** → 看 [原生写作客户端接入](/novel/native)（填根地址 `https://relay.tenshimomone.com/`）。
:::

## 四、兑换步骤

1. 打开密钥兑换页：
   <CopyBox label="密钥兑换页" text="https://redeem.tenshimomone.com/" href="https://redeem.tenshimomone.com/" linkText="↗ 打开兑换页" buttonText="📋 复制链接" />
2. 粘贴购买的小说月卡 `CDK-` 兑换码、设置一个 **4–64 位找回口令**（如常用暗号或 QQ 号），点击 **兑换**。
3. 复制或点击 **下载凭证 (.txt)** 保存生成的 `skr_` 小说密钥；当前浏览器也会自动留存记录，换设备或遗失时可在兑换页切到 **「找回 / 查余额」** 凭 `CDK-` 兑换码 + 找回口令自助取回（若忘记口令再私信客服提供 `CDK-` 协助）。
