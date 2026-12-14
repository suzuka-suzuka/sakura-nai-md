# 绘图接入方式总览与选型

兑换到绘图 `skr_` 密钥后，你**只需要挑 1 种最适合自己的工具**接入即可，无需全部安装。

## 5 秒选对你的绘图工具

| 接入方式 | 适合人群 | 特点与亮点 | 教程入口 |
| --- | --- | --- | --- |
| **🌐 星绘在线画图网页** | **绝大多数新手、全平台通用** | **免安装、打开即画**，原生支持 V5 / V5 Medium / V4.5、精准参考、Vibe、局部重绘与余量查看 | [查看网页直连教程 →](/drawing/web) |
| **✨ 絵空 Esora（Win/安卓推荐）** | **Windows / Android 用户** | **开源多端客户端**，官网级布局，原生支持 V5 / 节省档 / V4.5、点数与体力直显、精准参考、Vibe、导演工具、3D 摆姿画布、自动存图图库与自动更新（目前仅支持 Win / 安卓） | [查看 Esora 教程 →](/drawing/esora) |
| **💻 Aaalice NAI Launcher** | 喜欢独立桌面软件的 PC 用户 | 界面清爽、支持实时预览、多图管理、Vibe 与放大工具 | [查看 Aaalice 教程 →](/drawing/aaalice) |
| **🧰 Auto-NovelAI-Refactor (ANR)** | 批量跑图、抽卡党、进阶玩家 | 本地开源 WebUI（无需显卡），支持批量排队、通配符、角色分区与图库筛选 | [查看 ANR 教程 →](/drawing/anr) |
| **🍺 酒馆 SillyTavern 配图** | SillyTavern 角色扮演玩家 | 支持 **柏宝绘 / 小白X / 智绘姬** 三种主流插件，聊天中自动或一键生成场景插图 | [查看酒馆配图教程 →](/drawing/sillytavern) |
| **🔌 其他第三方工具** | 使用自选客户端或脚本的用户 | 只要支持 NovelAI 原生接口与自定义 Base URL 即可通用接入 | [查看通用配置 →](/drawing/other) |

## 所有绘图客户端通用的两项必填信息

<CopyBox label="接口地址 / Base URL" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

- **API Key / Token**：粘贴兑换页获得的 **`skr_` 开头完整绘图密钥**（切勿手动添加 `Bearer ` 前缀，也不要误填 `CDK-` 兑换码或小说专用密钥）。
- **模型选择提醒**：「月卡：V4.5 无限小图（无 V5 体力）」用户请务必在客户端里选择 **V4.5 模型**（如 `nai-diffusion-4-5-full`），切勿选 V5。
