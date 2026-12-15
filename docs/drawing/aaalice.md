# Aaalice NAI Launcher 接入教程

Aaalice NAI Launcher 是一款体验非常好的开源桌面端 NovelAI 客户端，原生支持流式预览、图生图、局部重绘、Vibe 编码、图像工具和独立放大。

<CopyBox label="客户端下载地址（GitHub Releases）" text="https://github.com/Aaalice233/Aaalice_NAI_Launcher/releases/latest" href="https://github.com/Aaalice233/Aaalice_NAI_Launcher/releases/latest" linkText="⬇️ 前往下载" buttonText="📋 复制链接" />

## 配置步骤

1. 下载并安装对应系统的安装包，打开软件。
2. 在登录方式中选择 **第三方站点**。
3. 按下表填写配置信息：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **第三方 API 站点** | `https://relay.tenshimomone.com/` | 必填，不要漏掉 `https://` |
| **图像 API 站点（可选）** | 留空，或填写同一个接口地址 | 默认留空即可 |
| **昵称** | `星绘补给站` | 任意易记名称即可 |
| **API Token** | 兑换页获得的 `skr_` 密钥 | 只填 `skr_...` 本身，勿加 `Bearer ` |

<CopyBox label="第三方 API 站点地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

4. 点击 **验证并登录**。
5. 进入绘图工作台后，选择对应模型（**V4.5 月卡用户可选 V4.5 / V4 / V3 等任意非 V5 模型**，推荐 V4.5，切勿选 V5；含 V5 体力用户可选 V5 / V5 Medium 或非 V5 模型），确认尺寸 ≤ `1024×1024`（推荐 `832×1216`）、步数 ≤ `28`、单次 `1` 张即可开始生成。

::: tip 进阶功能与网络提示
- **网络环境建议**：使用本站服务**最好开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现生图慢或无法连接的情况。
- 在客户端内使用 **精准参考**、**Vibe 编码/多张 Vibe**、**独立放大** 或 **V5 Max 增强** 时，额外点数消耗规则与 NovelAI 官网完全一致，可提前在 [功能与精算器](/features/) 核对。
- 如使用 V5 Medium 节约模式（`nai-diffusion-5-full-medium`），步数会自动按 14 步 + Euler Ancestral 处理。
:::
