# 酒馆 SillyTavern 配图接入（三种方案任选其一）

<span class="sk-badge sk-badge-green">✅ 全部支持 V5 &amp; V4.5</span>

在酒馆中配图只需在下方 **3 种方案（柏宝绘 / 小白X / 智绘姬）中任选 1 种** 安装使用即可，无需同时开启多个画图插件。

::: tip 点击右下角「📄 极简无图」可一键隐藏/显示所有配图
所有截图均支持**点击放大预览**，并用键盘左右方向键切换。
:::

::: danger ⚠️ 无点数套餐必读：请务必关闭「精准参考」与「Vibe」，避免误报「402 无有效订阅」
- **适用套餐**：所有**无点数（余额为 0）**套餐——包括 **「月卡：V4.5 无限小图（无 V5 体力）」「月卡：4 人共享 Opus（无点）」「体验：1 天 Opus」**，以及**点数已用完**的套餐。
- **必做设置**：在酒馆画图插件（柏宝绘 / 小白X / 智绘姬等）中，务必**关闭「精准参考（角色参考 / Director Reference）」和「Vibe（画风参考 / Vibe Transfer）」**！这两项属于官方附加扣点功能（精准参考每次生图必扣 5 点/参考/张，Vibe 首次编码新图扣 2 点、超过 4 张额外扣点且 V5 暂不支持 Vibe），无点数余额时会直接被接口拒绝。同时请保持小图规格（推荐 `832×1216` 或 `1024×1024`、步数 `≤ 28`、单次 `1` 张；V4.5 月卡用户可选 V4.5 / V4 / V3 等非 V5 模型，切勿选 V5）。
- **关于酒馆报错 `402 无有效订阅`（极易误解！）**：当无点数套餐触发了需要扣点或 V5 体力的功能时，本站中转实际返回的是 **HTTP 402（Anlas 点数不足 / V5 体力不足）** 的中文提示；但**酒馆及其画图插件在收到 HTTP 402 时，往往不会显示后端的真实报错原文，只会统一弹窗提示「`402 无有效订阅`」（或 `No active subscription`）**！
- **结论**：看到 `402 无有效订阅` **并不是密钥过期、失效或没买订阅**，而是当前生图参数触发了点数/体力扣除但余额不足。按上方要求**关闭精准参考与 Vibe**、调回小图规格（或切回 V4.5 等非 V5 模型）即可立即正常出图；如需在酒馆使用精准参考/Vibe，可用纯点数码给原绘图密钥[充值点数](/guide/redeem#topup)或选用带点数档位（详见 [套餐权益与计费规则](/guide/plans) 或 [报错排障中心](/errors/)）。
:::

::: warning 🌐 网络环境建议
使用本站接口为酒馆配图时，**最好开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现生图慢、连接超时或无法连接的情况。
:::

## 前置准备

### ① 先接通酒馆主聊天模型（聊天模型写词，NovelAI 负责画图）

以 DeepSeek 为例：点酒馆顶部的 **① 插头图标 → ② 聊天补全 → ③ DeepSeek**，点 **④ 钥匙图标** 添加你自己的聊天模型 API Key，选择模型（如 `deepseek-flash`）后点 **连接**。

::: danger 切勿把绘图密钥填进主聊天接口！
本站的**绘图 `skr_` 密钥**仅填在下方画图插件的 NovelAI 渠道中；酒馆主聊天仍使用你原本的聊天模型（或单独购买的[小说月卡专用密钥](/novel/)）。
:::

可先发一句「用一句中文描写撑伞走过樱花小巷的旅人」确认能收到回复。

<StepFigure
  src="/assets/tavern-chat-deepseek.png"
  alt="API 连接面板依次选择聊天补全、DeepSeek、管理 API 密钥和 DeepSeek Flash 模型"
  caption="① 插头图标 → ② 聊天补全 → ③ DeepSeek → ④ 填聊天模型密钥 → ⑤ 选模型并连接"
/>

### ② 如何安装酒馆扩展程序（三方案共用入口）

1. 点击酒馆顶部的 **① 扩展程序** 图标，再点右上角的 **② 安装扩展程序**。
2. 把所选扩展的 GitHub 仓库地址粘贴到弹窗的 URL 输入框，分支留空，点 **只给我安装**。
3. 安装完成后**刷新酒馆网页**即可启用。

<StepFigure
  src="/assets/tavern-extension-setup.png"
  alt="从顶部扩展程序打开安装扩展程序，在弹窗粘贴仓库地址并选择只给我安装"
  caption="① 顶部扩展程序 → ② 安装扩展程序 → 粘贴仓库 URL → 点「只给我安装」"
/>

---

## 方案一：柏宝绘（ST-BaiBai-Image 扩展）

[📖 柏宝绘官方文档 ↗](https://github.com/baibai-git/ST-BaiBai-Image/blob/main/README.md)

### 安装与接入

1. 打开酒馆顶部 **扩展程序 → 安装扩展程序**，粘贴柏宝绘仓库地址并点击 **只给我安装**（安装后刷新酒馆）：
   <CopyBox label="柏宝绘 GitHub 仓库地址" text="https://github.com/baibai-git/ST-BaiBai-Image" buttonText="📋 复制仓库地址" />
2. 刷新酒馆后，点击聊天输入框左侧的 **① 魔杖图标 → ② 柏宝绘**，进入面板后切换到 **渠道 → NAI**。
   <StepFigure
     src="/assets/tavern-baibai-entry.png"
     alt="从聊天框左侧的魔杖菜单打开柏宝绘"
     caption="① 聊天框左侧魔杖图标 → ② 点击「柏宝绘」"
   />
3. 展开 **接入点**，点 **＋ 添加接入点**，名称填写 **星绘补给站**，按下表填写后点 **完成**：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **接口地址** | `https://relay.tenshimomone.com/` | 填写根地址即可（兼容插件自动加 `/ai/` 测连） |
| **API Key** | 兑换页获得的 `skr_` 密钥 | 只填 `skr_...` 本身，勿加 `Bearer ` |

<CopyBox label="柏宝绘接口地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

<StepFigure
  src="/assets/tavern-baibai-novelai.png"
  alt="柏宝绘的 NovelAI 渠道配置，新增星绘补给站接入点并设置接口地址和 API Key"
  caption="柏宝绘 NAI 渠道配置：添加「星绘补给站」接入点，填入接口地址与 skr_ 密钥后保存"
/>

4. 在 **出图方案** 中点铅笔编辑当前方案，把接入点切到 **星绘补给站**，选择模型并保存，再点 **用 NovelAI 出图**（**「V4.5 无限小图」月卡用户可选 V4.5 / V4 / V3 等任意非 V5 模型**，推荐 V4.5，切勿选 V5；含 V5 体力或点数用户可选 V5 / V5 Medium 或非 V5 模型；**无点数套餐请同时确认方案内已关闭「精准参考」与「Vibe」**，避免酒馆误报 `402 无有效订阅`）。
5. **写 Tag 用的对话渠道**：在插件设置中保持默认（不配置副 API 即自动跟随酒馆主 API）。

### 在聊天中配图（手动触发 & 自动配图）

1. 点 AI 回复右上角的 **① ⋯ → ② 调色盘**（生成生图 tag）。
2. 柏宝绘读取本楼正文并在同一楼插入配图卡片，点 **③ 生成图片**。
3. 出图完成后，插图直接展示在当前楼层卡片内。
4. 如需自动配图，在 **设置 → 自动生成 tag** 中同时勾选 **自动生成 tag** 与 **自动生成图片**。

<div class="sk-figure-grid">
  <StepFigure src="/assets/tavern-baibai-message-menu.png" alt="柏宝绘聊天楼层入口" caption="① 点回复右上角 ⋯ → ② 点调色盘生成 Tag" />
  <StepFigure src="/assets/tavern-baibai-message-tags.png" alt="柏宝绘插入绘图卡片" caption="③ 点击同楼层配图卡片上的「生成图片」" />
  <StepFigure src="/assets/tavern-baibai-message-result.png" alt="柏宝绘生成插图结果" caption="生成的插图直接展示在当前回复楼层卡片中" />
  <StepFigure src="/assets/tavern-baibai-chat.png" alt="柏宝绘自动配图开关" caption="勾选「自动生成 tag」与「自动生成图片」即可自动配图" />
</div>

---

## 方案二：小白X / LittleWhiteBox（内置 AI 画图模块）

[📖 小白X 画图官方文档 ↗](https://github.com/RT15548/LittleWhiteBox/blob/main/docs/user/draw.md)

### 安装与接入

1. 在酒馆 **扩展程序 → 安装扩展程序** 中安装小白X：
   <CopyBox label="小白X GitHub 仓库地址" text="https://github.com/RT15548/LittleWhiteBox" buttonText="📋 复制仓库地址" />
2. 安装后刷新，打开 **扩展设置 → 小白X → 辅助工具 → AI 画图**，在 **① 画图后端** 选择 **NovelAI**，再点旁边的 **② 画图设置**。
   <StepFigure
     src="/assets/tavern-whitebox-entry.png"
     alt="小白X 的辅助工具中选择 NovelAI 画图后端并打开画图设置"
     caption="小白X → 辅助工具 → AI 画图：① 画图后端选 NovelAI → ② 点击「画图设置」"
   />
3. 切换到 **① API 配置** 页面，按下表填写后点 **⑤ 保存**，再点 **测试连接**（也可到 `快速测试` 页点 `生成` 验证出图）：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **② NovelAI API Key** | 兑换页获得的 `skr_` 密钥 | 只粘贴 `skr_...` |
| **③ 第三方端点 URL（可选）** | `https://relay.tenshimomone.com/` | 必填 |
| **④ 发送方式** | **前端直连** | 选择前端直连 |

<CopyBox label="第三方端点 URL" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

<StepFigure
  src="/assets/tavern-whitebox-api.png"
  alt="小白X 的 API 配置页，标出密钥、第三方端点、前端直连和保存"
  caption="① API 配置 → ② 填 skr_ 密钥 → ③ 填第三方端点 URL → ④ 选前端直连 → ⑤ 点保存"
/>

4. 切换到 **绘图参数** 页面选择模型（**「V4.5 无限小图」月卡用户可选 `NAI V4.5 Full` 等任意非 V5 模型**，切勿选 V5；含 V5 体力或点数用户可选 V5 或非 V5 模型），推荐尺寸 `832×1216`、步数 `28`（**无点数套餐请确认关闭「精准参考」与「Vibe」**，否则酒馆会报错 `402 无有效订阅`）。
   <StepFigure
     src="/assets/tavern-whitebox-v45.png"
     alt="小白X 绘图参数示例，选择 V5 或 NAI V4.5 Full，尺寸 832×1216，步数 28"
     caption="绘图参数设置：选择 V5 或 V4.5 模型，尺寸建议 832×1216、Steps 填 28"
   />
5. **配置「场景 Agent」（⚠️ 必配项！不配会在聊天里报错 `尚未选择模型`）**：
   - 切换到 **① 场景 Agent** 页面——这里填写的是负责“读剧情、写生图 TAG”的**聊天 AI 模型**（**切勿把本站绘图 `skr_` 密钥填在这里**）。
   - 选择聊天接口类型（如 `OpenAI 兼容`、`Anthropic`、`Google AI`），填入你聊天模型的 `Base URL`、`API Key` 和 `Model` 后点右上角保存（如用 DeepSeek，可填 `https://api.deepseek.com`、模型 `deepseek-flash`，关闭思考模式后保存）。
   <StepFigure
     src="/assets/tavern-whitebox-agent.png"
     alt="小白X 场景 Agent 中的 OpenAI 兼容服务、Base URL、模型和保存入口"
     caption="① 场景 Agent → ② 选聊天接口类型 → ③④⑤ 填聊天模型地址/Key/模型名 → ⑥ 点击保存"
   />
6. **在聊天中开始配图**：点击 AI 回复右上角胶囊里的 **① 调色盘按钮** 即可为本楼配图；需要自动配图时，在画图设置面板右上角切换为 **自动**。

<div class="sk-figure-grid">
  <StepFigure src="/assets/tavern-whitebox-brush.png" alt="小白X 手动配图按钮" caption="步骤 A：点击角色回复右上角胶囊中的调色盘按钮触发配图" />
  <StepFigure src="/assets/tavern-whitebox-result.png" alt="小白X 生成图片结果" caption="步骤 B：NovelAI 出图完成后，插图直接嵌入该条聊天回复内" />
</div>

---

## 方案三：智绘姬 / st-chatu8（悬浮球标记触发扩展）

[📖 智绘姬官方文档 ↗](https://github.com/damoshen123/st-chatu8/blob/main/README.md)

### 安装与接入

1. 在酒馆 **扩展程序 → 安装扩展程序** 中安装智绘姬：
   <CopyBox label="智绘姬 GitHub 仓库地址" text="https://github.com/damoshen123/st-chatu8" buttonText="📋 复制仓库地址" />
2. 刷新页面后点击页面上的 **画笔悬浮球** 打开智绘姬设置。在 **主要设置** 中开启 **① 启用插件**，**② 模式** 选 **NovelAI**，**③ 客户端** 选 **浏览器**。
   <StepFigure
     src="/assets/tavern-chatu8-main.png"
     alt="智绘姬主要设置，启用插件、模式选择 NovelAI、客户端选择浏览器"
     caption="智绘姬主要设置：① 启用插件 → ② 模式选 NovelAI → ③ 客户端选浏览器"
   />
3. 切换到左侧 **NovelAI** 页面，按下表填写并选择模型：

| 字段 / 开关 | 设置内容 | 说明 |
| --- | --- | --- |
| **① NovelAI API** | 兑换页获得的 `skr_` 密钥 | 只填 `skr_...` |
| **② 站点** | **其他站点** | 必须选其他站点 |
| **③ 其他 novelai 站点** | `https://relay.tenshimomone.com/` | 填写根地址 |
| **④ 启用云端队列** | **关闭** | 务必关闭 |
| **⑤ 模型** | `nai-diffusion-5-full` 或 `nai-diffusion-4-5-full` 等 | **V4.5 月卡用户可选 V4.5 / V4 / V3 等非 V5 模型（推荐 `nai-diffusion-4-5-full`，勿选 V5）** |
| **⑥ 精准参考 / Vibe** | **无点数套餐务必关闭** | 否则会因点数不足导致酒馆统一误报 `402 无有效订阅` |

<CopyBox label="其他 novelai 站点地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

<StepFigure
  src="/assets/tavern-chatu8-novelai.png"
  alt="智绘姬 NovelAI 配置，站点选其他站点、填写接口地址、关闭云端队列并选择模型"
  caption="① 填 skr_ 密钥 → ② 站点选其他站点 → ③ 填接口地址 → ④ 关闭云端队列 → ⑤ 选择模型"
/>

### 在聊天中配图（标记触发 & 自动生成）

智绘姬默认识别以 `image###` 开头、`###` 结尾的绘图标记。可以直接发测试消息让聊天模型输出，或点回复右上角铅笔手动贴入测试：

<CopyBox
  label="聊天测试消息（发给角色测试）"
  text="写两句中文，描写旅人撑伞走过雨后的樱花小巷。正文之后另起一行，原样输出这条绘图标记：image###traveling girl, transparent umbrella, cherry blossom alley, falling petals, stone pavement, paper lanterns, dusk###"
  buttonText="📋 复制测试消息"
/>

<CopyBox
  label="纯绘图标记（手动编辑贴入回复末尾）"
  text="image###traveling girl, transparent umbrella, cherry blossom alley, falling petals, stone pavement, paper lanterns, dusk###"
  buttonText="📋 复制绘图标记"
/>

<div class="sk-figure-grid">
  <StepFigure src="/assets/tavern-chatu8-message-edit.png" alt="编辑回复贴入绘图标记" caption="① 点铅笔编辑回复 → 末尾贴入绘图标记 → ② 点绿勾保存" />
  <StepFigure src="/assets/tavern-chatu8-message-generate.png" alt="标记转为生成图片按钮" caption="③ 绘图标记自动转化为「生成图片」按钮" />
  <StepFigure src="/assets/tavern-chatu8-message-result.png" alt="智绘姬生成插图内嵌展示" caption="出图完成后插图直接展示在当前角色回复内" />
  <StepFigure src="/assets/tavern-chatu8-message-auto.png" alt="开启自动点击生成" caption="主要设置 → 自动化与生成控制中开启「自动点击生成」即可全自动配图" />
</div>
