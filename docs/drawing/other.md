# 其他支持第三方 NovelAI 的客户端通用配置

凡是支持 NovelAI 原生接口、且允许自定义接口地址（Base URL / Endpoint）的合规客户端、插件或个人交互式工具，均可按以下配置直接接入：

| 字段 | 填写内容 | 说明 |
| --- | --- | --- |
| **服务类型** | NovelAI | 原生接口协议兼容 |
| **第三方地址 / Base URL** | `https://relay.tenshimomone.com/` | 填写根地址，无需拼接 `/ai/...` |
| **API Key / Token** | 兑换页获得的 `skr_` 绘图密钥 | 切勿加 `Bearer ` 前缀（HTTP 协议层由客户端自动加 `Authorization: Bearer skr_...`） |

<CopyBox label="第三方接口地址（Base URL）" text="https://relay.tenshimomone.com/" buttonText="📋 复制接口地址" />

## 兼容说明

- **额度查询**：同时兼容 `/user/subscription`、`/ai/user/subscription` 与 `/user/data` 三种常见客户端查询路径。
- **请求体格式**：支持标准 `application/json` 以及 Aaalice 等客户端使用的 `multipart/form-data` 提交。
- **流式预览**：支持 `sse` 与原生 `msgpack` 两种流式输出格式。
- **网络环境建议**：调用本站接口**最好具备并开启稳定的「魔法 / 梯子（科学上网）」**，否则可能会出现生图慢、连接超时或无法连接的情况。
- **并发与使用规范**：每枚密钥同一时间仅受理 **1 个**生成请求（并发提交不排队，直接返回 `429 请等上一次生成结束后再试。`），请等待当前生成完成后再提交下一次请求；请仅限本人正常手动使用，禁止自动化、脚本、无人值守挂机、刷量及转售行为（触发防滥用将返回 `403 USAGE_RESTRICTED`），详见 [使用规范与 403 / 429 说明](/guide/faq#rate-limit)。
- **安全开关提示**：部分桌面客户端默认禁止向非官方域名发送 Token，请在客户端设置中开启「允许向自定义 / 非官方 Endpoint 发送 Token」。

如需自行开发或排查接口字段细节，请直接查阅 [API 接口文档](/api/)。
