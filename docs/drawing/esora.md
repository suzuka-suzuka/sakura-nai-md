# 絵空 Esora 客户端接入教程

<span class="sk-badge sk-badge-sakura">✨ 开源推荐 · Windows / Android · 官网级体验</span>

**絵空 Esora** 是一款开源的 NovelAI 第三方绘图客户端（GPL-3.0），支持 **Windows 10/11 (x64)** 与 **Android 11+**。布局与用语贴近 NovelAI 官网，开箱即用，原生兼容星绘补给站的 **V5 体力与点数显示**、**V5 Medium 节省档**、精准参考、Vibe、导演工具以及自动存图图库。

::: info 平台支持说明
目前 Esora 仅支持 **Windows（x64）** 和 **Android（11 及以上）**，暂不支持 macOS / iOS / Linux。苹果或 Linux 设备推荐直接使用 [星绘在线画图网页](/drawing/web) 或其他跨平台客户端。
:::

<CopyBox label="客户端下载地址（GitHub Releases）" text="https://github.com/suzuka-suzuka/Esora/releases/latest" href="https://github.com/suzuka-suzuka/Esora/releases/latest" linkText="⬇️ 前往下载" buttonText="📋 复制链接" />

## 为什么推荐 Esora？

- **全模型与官网同款布局**：支持 **V5 Full**（含 **节省档 / V5 Medium** 与 **标准档**）、**V5 Curated**、**V4.5**、**V4**、**V3**，支持实时流式预览、多角色提示词与角色位置、标签补全、权重高亮和提示词片段。
- **直看剩余点数与 V5 体力**：原生对接 `/user/subscription`，可直接显示剩余点数与 Opus V5 免费体力比例，并在生图前预估点数/体力消耗。
- **完整进阶工具与 3D 摆姿画布**：支持图生图、局部重绘、聚焦重绘、扩图、精准参考、Vibe 迁移、增强/变体/放大、导演工具（去背景、线稿、草图、上色、表情、去杂物），画布还支持导入 **3D 模型图层（VRM / PMX / GLB）** 摆姿势辅助构图。
- **自动存图与本地图库**：每张生成的原图自动落盘保存（保留完整 PNG 参数），内置图库支持按日期/文件夹浏览、搜提示词和种子、收藏、一键复用参数，以及拖入/粘贴/相册选图读取参数。
- **多语言与内置自动更新**：支持简体中文、繁体中文、English、日本語切换，启动时可自动检查并校验新版更新。

## 下载与安装

打开上方 [GitHub Releases 最新版本页](https://github.com/suzuka-suzuka/Esora/releases/latest)，按设备选择对应安装包：

- **Windows（推荐安装版）**：下载 `-windows-x64-setup.exe` 按向导安装（默认装到当前用户目录，无需管理员权限）；也可选择免安装版 ZIP，完整解压后双击 `esora.exe` 运行。
- **Android**：绝大多数手机下载 `-android-arm64-v8a.apk` 即可；若不确定手机架构，下载 `-android.apk` 通用版。

::: tip Windows「未知发布者」提示说明
Windows 安装包采用自签名证书，首次运行可能弹出系统安全提示。请确认从官方 GitHub 仓库下载，也可结合发布页的 `SHA256SUMS.txt` 核对文件哈希后放心安装。
:::

## 配置步骤

1. 首次打开 Esora 会直接进入 **欢迎页**（右上角可切换界面语言），选择 **第三方服务**。
2. 按下表填写服务地址与密钥：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **服务地址** | `https://relay.tenshimomone.com/` | 填写根地址即可，无需拼接后缀 |
| **密钥** | 兑换页获得的 `skr_` 绘图密钥 | 只填 `skr_...` 本身，切勿加 `Bearer ` 前缀 |

<CopyBox label="服务地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

3. 点击 **连接并进入**，验证通过后会自动保存配置并进入生成页显示剩余点数与 V5 体力（如需使用代理，可直接在同一页展开 **代理设置**）。
   - 如果此前点了「暂时跳过」或后续需要更换密钥，可点界面上的 **未连接** 重新打开引导，或在 **设置 → 连接**（Android 点左上角菜单进入 **应用设置 → 连接**）修改后点击 **测试连接**。
4. 在生成页选择与你套餐匹配的模型：
   - **「V4.5 无限小图」月卡用户**：可选任意**非 V5 模型**（推荐 **V4.5 Full / Curated**，V4 / V3 同样可用，切勿选 V5）；
   - **含 V5 体力或点数用户**：可选 **V5 Full**（支持在模式中切换 **节省** 档即 V5 Medium 节约模式，每张仅扣 `0.5` 张体力；或 **标准** 档，每张扣 `1` 张体力）、**V5 Curated** 或 **V4.5 / V4 / V3 等非 V5 模型**；
   - 保持尺寸 ≤ `1024×1024`（推荐 `832×1216`）、步数 ≤ `28`、单次 `1` 张即可享受小图免费 / 体力权益。

## 代理、存图与进阶提示

::: tip 使用小贴士
- **网络与代理设置**：使用本站服务**最好配备并开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现生图慢或无法连接的情况。Windows 默认跟随系统代理，Android 默认直连；如需手动设置，可在欢迎页的 **代理设置** 或 **设置 → 连接** 中配置代理（手动填写 HTTP 端口或混合端口如 `127.0.0.1:7890`，不支持 SOCKS 端口），开启代理后也可顺畅检查 GitHub 自动更新。
- **图片保存位置**：Windows 默认保存在 `文档\Esora\images\日期\`，Android 默认按日期保存到系统相册 `Pictures/Esora/`；均可在 **设置 → 图片和文件 → 更改文件夹** 中自定义存图目录。
- **计费说明**：在 Esora 内使用精准参考、Vibe 编码/多张 Vibe、独立放大、导演工具或 V5 Max 增强时，额外点数消耗规则与 NovelAI 官网完全一致，可随时对照 [功能与精算器](/features/) 核对。
- **问题反馈**：若使用中遇到异常，可在 **设置 → 关于** 导出 `errors.log` 并在 [GitHub Issues](https://github.com/suzuka-suzuka/Esora/issues) 反馈，或联系客服协助排查。
:::
