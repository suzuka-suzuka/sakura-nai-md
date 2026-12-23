# 酒馆与 OpenAI 兼容客户端小说接入教程

无论你是用 **SillyTavern 酒馆**、各类 AI 聊天客户端（Cherry Studio、ChatBox 等），还是支持自定义 OpenAI 接口的写作软件，都可以通过 OpenAI 兼容协议直接接入本站小说月卡。

::: tip 想直接写小说（带记忆、作者注、设定集与分支历史）？
如果你并非专门玩酒馆角色卡，而是想免安装直接进行长篇小说创作或文字冒险，推荐直接使用配套的 **[星绘在线写作网页（Sakura Writer）](/novel/web)**（内置接口地址，填密钥即可开写）。
:::

## 一、通用配置信息

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **API 类型 / 兼容协议** | OpenAI 兼容（Custom OpenAI） | 支持聊天补全与文本补全 |
| **API 地址 / Base URL** | `https://relay.tenshimomone.com/v1` | **注意末尾带 `/v1`** |
| **API Key** | 兑换页获得的**小说专用 `skr_` 密钥** | 只填 `skr_...` 本身，勿加 `Bearer ` |
| **流式传输（Streaming）** | 建议开启（`stream: true`） | 打字机逐字输出，体验更好 |

<CopyBox label="OpenAI 兼容接口地址（带 /v1）" text="https://relay.tenshimomone.com/v1" buttonText="📋 复制 /v1 地址" />

::: tip 按官方 `text.novelai.net` 路径拼接的客户端怎么填？
如果你的客户端会自己往地址后面拼接 `/oa/v1/chat/completions` 或 `/oa/v1/completions`（NovelAI 官方文本接口路径），只需直接填写**根地址** `https://relay.tenshimomone.com/` 即可——本站的 `/oa/v1/*` 与 `/v1/*` 完全等价。
:::

## 二、SillyTavern 酒馆配置步骤

### 方式 A：聊天补全模式（Chat Completion，最常用）

1. 点击酒馆顶部 **插头图标（API 连接）**。
2. **API 类型** 选择 **聊天补全（Chat Completion）**。
3. **聊天补全来源** 选择 **自定义（OpenAI 兼容 / Custom OpenAI-compatible）**。
4. 按下表填写配置：
   - **自定义端点（Server URL）**：`https://relay.tenshimomone.com/v1`
   - **自定义 API 密钥**：粘贴你的**小说专用 `skr_` 密钥**（切勿填入绘图密钥）
5. 点击 **连接（Connect）**，拉取可用模型列表（通过 `GET /v1/models` 自动获取）。
6. 在模型下拉框中选择你想使用的 NovelAI 文本模型，建议在生成设置中开启 **流式传输（Streaming）**，即可开始对话或续写。

### 方式 B：文本补全模式（Text Completion，纯小说续写风）

如果你更喜欢 NovelAI 原汁原味的「接着上文自然续写」而非一问一答的聊天格式：

1. 在酒馆 **API 连接** 中将 **API 类型** 设为 **文本补全（Text Completion）**。
2. 来源选择 **自定义（OpenAI 兼容）**（对应 `POST /v1/completions`）。
3. 端点同样填写 `https://relay.tenshimomone.com/v1`，填入小说专用 `skr_` 密钥并连接即可。

::: info 酒馆同时用「小说月卡聊天 + 绘图卡配图」怎么配？
两者完全可以共存且互不干扰：
- **酒馆主 API 连接** → 填 `https://relay.tenshimomone.com/v1` + **小说专用 `skr_` 密钥**；
- **画图插件（柏宝绘 / 小白X / 智绘姬）的 NovelAI 渠道** → 填 `https://relay.tenshimomone.com/` + **绘图专用 `skr_` 密钥**。

请一定核对清楚不要填反！
:::

## 三、常见排查

- **连接时报 `403 此接口需要小说专用密钥`**：说明填成了绘图密钥，请换回小说月卡兑换出的 `skr_` 密钥。
- **报 `403 USAGE_RESTRICTED`（防滥用限制）**：首次触发时免费生成功能暂时受限，恢复后再次触发将被封禁。个人正常聊天写作一般不会触发，如遇此提示请停止自动化、脚本调用、无人值守、刷量或多人共用并关闭自动重试。如怀疑误触发，可附截图与 `X-Request-Id` 联系客服核查。[查看使用规范与 403 / 429 说明](/guide/faq#rate-limit)
- **报 `400 小说请求参数无效或内容过长`**：检查模型名称是否拼写正确，或适当调低酒馆的「最大上下文长度（Context Size）」（如使用 Erato / Kayra 建议调至 **8192** 及以内，且不超过所选模型上限）。
- **报 `429`**：本地并发触发时提示 `请等上一次生成结束后再试。`（每枚密钥同时仅受理 1 条生成请求，并发提交不再排队），上游临时限流时提示 `小说上游限流，请稍后重试`，均不代表封号且不计费。等待当前生成完成后再发送下一条，关闭自动重试即可。[查看使用规范与 403 / 429 说明](/guide/faq#rate-limit)

需要完整请求体与 `curl` 示例的开发者，可查阅 [小说文本 API 文档](/api/text)。
