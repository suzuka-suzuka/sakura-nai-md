# Auto-NovelAI-Refactor（ANR 工作台）接入教程

Auto-NovelAI-Refactor（简称 ANR）是开源本地 WebUI（无需显卡），适合需要**多词条抽卡、通配符抽卡、角色分区、导演工具与本地图库筛选**的进阶用户（需提前安装 Python 3.10+）。

<CopyBox label="GitHub 仓库地址" text="https://github.com/zhulinyv/Auto-NovelAI-Refactor" href="https://github.com/zhulinyv/Auto-NovelAI-Refactor" linkText="⬇️ 访问仓库" buttonText="📋 复制链接" />

## 配置步骤

1. 克隆或下载解压仓库：
   - **Windows 用户**：直接双击目录中的 `run.bat`，会自动安装依赖并启动，浏览器会自动打开 `http://127.0.0.1:11451`；
   - **macOS / Linux 用户**：执行 `pip install -r requirements.txt` 后运行 `python -X utf8 main.py`。
2. 在网页左侧进入 **⚙️ 配置设置**，按下表填写密钥与服务地址：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **🔑 Token（每行一个）** | 兑换页获得的 `skr_` 密钥 | 切勿加 `Bearer ` 前缀 |
| **🛰️ 服务地址** | `https://relay.tenshimomone.com/` | 填写根地址即可 |

<CopyBox label="服务地址" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

3. 点击右上角 **💾 保存**（服务地址与 Token 均会**立即生效，无需重启**）。
4. 回到生图界面，选择对应模型（支持 **V5 Full**、**V5 Full Medium 节约模式** 及 **V4.5 / V4 / V3** 等非 V5 模型；**V4.5 月卡用户可选任意非 V5 模型，推荐 V4.5，切勿选 V5**），确认尺寸 ≤ `1024×1024`、步数 ≤ `28` 后即可开始生成。

::: tip 使用小贴士
- **网络环境建议**：使用本站服务**最好开启稳定的「魔法 / 梯子（科学上网）」**（并在 ANR 或系统代理中确保生效），否则可能会出现生图慢、超时或无法连接的情况；
- **并发与使用规范提醒**：每枚密钥同一时间仅受理 **1 个**生成请求，并发提交会直接返回 `429 请等上一次生成结束后再试。`（不会排队），请在客户端保持单任务顺序提交；请正常个人手动使用，勿用于自动化脚本调用、无人值守挂机刷量或转售共享（触发防滥用会返回 `403 USAGE_RESTRICTED`），详见 [使用规范与 403 / 429 说明](/guide/faq#rate-limit)；
- 支持流式预览与单任务顺序提交；
- 如使用旧版 V3 模型，已支持勾选 `SMEA` 及 `SMEA DYN`（动态 SMEA 仅支持 V3 且不可使用 DDIM 采样器，文生图、图生图与重绘均可转发，仅文生图按倍率加价；V4.5 / V5 无此项，可正常使用）；
- 如只需日常轻度画图，推荐直接使用 [星绘网页](/drawing/web)、[絵空 Esora（Win/安卓）](/drawing/esora) 或 [Aaalice 客户端](/drawing/aaalice)。
:::
