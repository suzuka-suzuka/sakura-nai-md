import { defineConfig } from 'vitepress'

export default defineConfig({
  lang: 'zh-CN',
  title: '星绘补给站',
  titleTemplate: ':title | 星绘补给站文档',
  description: '星绘补给站 NovelAI 绘图与小说密钥兑换、客户端与酒馆接入教程、精准参考/Vibe/V5 体力与点数计费说明、报错排障中心及 API 接口文档。',
  cleanUrls: true,
  head: [
    [
      'link',
      {
        rel: 'icon',
        href: "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>🌸</text></svg>",
      },
    ],
  ],
  themeConfig: {
    siteTitle: '🌸 星绘补给站',
    nav: [
      { text: '兑换密钥', link: '/guide/redeem', activeMatch: '^/guide/(redeem|faq)' },
      { text: '套餐权益', link: '/guide/plans', activeMatch: '^/guide/plans' },
      { text: '绘图接入', link: '/drawing/', activeMatch: '^/drawing/' },
      { text: '小说接入', link: '/novel/', activeMatch: '^/novel/' },
      { text: '功能与计费', link: '/features/', activeMatch: '^/features/' },
      { text: '报错排障', link: '/errors/', activeMatch: '^/errors/' },
      { text: '接口文档', link: '/api/', activeMatch: '^/api/' },
      { text: '联系我们', link: '/contact', activeMatch: '^/contact' },
      {
        text: '快捷入口',
        items: [
          { text: '🔑 密钥兑换页', link: 'https://redeem.tenshimomone.com/' },
          { text: '🎨 星绘在线画图', link: 'https://nai.tenshimomone.com/' },
          { text: '✍️ 星绘在线写作', link: 'https://writer.tenshimomone.com/' },
          { text: '📋 套餐权益一览', link: '/guide/plans' },
        ],
      },
    ],
    sidebar: {
      '/guide/': [
        {
          text: '快速开始与套餐',
          items: [
            { text: '兑换密钥与点数充值', link: '/guide/redeem' },
            { text: '套餐权益与计费规则', link: '/guide/plans' },
            { text: '新手常见问答', link: '/guide/faq' },
          ],
        },
        {
          text: '下一步去哪里',
          items: [
            { text: '🎨 绘图接入教程', link: '/drawing/' },
            { text: '📖 小说接入教程', link: '/novel/' },
            { text: '🧮 点数与体力精算器', link: '/features/' },
            { text: '🔧 报错排障中心', link: '/errors/' },
          ],
        },
      ],
      '/drawing/': [
        {
          text: '绘图接入教程',
          items: [
            { text: '接入方式总览与选型', link: '/drawing/' },
            { text: '在线网页（最推荐）', link: '/drawing/web' },
            { text: '絵空 Esora（Win/安卓推荐）', link: '/drawing/esora' },
            { text: 'Aaalice NAI Launcher', link: '/drawing/aaalice' },
            { text: 'Auto-NovelAI-Refactor', link: '/drawing/anr' },
            { text: '酒馆 SillyTavern 配图', link: '/drawing/sillytavern' },
            { text: '其他第三方客户端', link: '/drawing/other' },
          ],
        },
      ],
      '/novel/': [
        {
          text: '小说接入教程',
          items: [
            { text: '小说月卡说明与选型', link: '/novel/' },
            { text: '星绘在线写作网页（最推荐）', link: '/novel/web' },
            { text: '酒馆与 OpenAI 兼容端接入', link: '/novel/sillytavern' },
            { text: '原生写作客户端接入', link: '/novel/native' },
          ],
        },
      ],
      '/features/': [
        {
          text: '功能与计费指南',
          items: [
            { text: '功能总览与交互式精算器', link: '/features/' },
            { text: '小图、V5 体力与点数规则', link: '/features/stamina-and-anlas' },
            { text: '精准参考与 Vibe 风格迁移', link: '/features/references' },
            { text: '图生图、重绘、放大与增强', link: '/features/editing-and-tools' },
            { text: 'V4.5 / V5 提示词实用速查', link: '/features/prompts' },
          ],
        },
      ],
      '/errors/': [
        {
          text: '报错排障中心',
          items: [
            { text: '报错分类与快速自查', link: '/errors/' },
          ],
        },
      ],
      '/api/': [
        {
          text: 'API 接口文档',
          items: [
            { text: '接入总览与鉴权规范', link: '/api/' },
            { text: '账号与额度查询接口', link: '/api/account' },
            { text: '绘图与图像工具接口', link: '/api/image' },
            { text: '小说文本生成接口', link: '/api/text' },
          ],
        },
      ],
    },
    search: {
      provider: 'local',
      options: {
        translations: {
          button: {
            buttonText: '搜索文档 / 报错码',
            buttonAriaLabel: '搜索文档',
          },
          modal: {
            displayDetails: '显示详细列表',
            resetButtonTitle: '清空查询',
            backButtonTitle: '关闭搜索',
            noResultsText: '没有找到相关内容，可尝试搜索 HTTP 状态码（如 402、415）或功能名',
            footer: {
              selectText: '选择',
              navigateText: '切换',
              closeText: '关闭',
            },
          },
        },
      },
    },
    outline: {
      level: [2, 3],
      label: '本页目录',
    },
    docFooter: {
      prev: '上一篇',
      next: '下一篇',
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录菜单',
    darkModeSwitchLabel: '主题切换',
    lightModeSwitchTitle: '切换到亮色主题',
    darkModeSwitchTitle: '切换到暗色主题',
    externalLinkIcon: true,
    footer: {
      message: '淘宝 & 闲鱼官方同店：星绘补给站 · 如需购卡、续费或找回密钥请通过下单平台私信客服',
      copyright: '© 星绘补给站',
    },
  },
})
