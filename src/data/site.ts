/**
 * 站点基础信息与个人简介配置
 * 如需调整首页简介、关于页正文或社交链接，直接修改此文件即可。
 */
export const siteConfig = {
  title: 'Anyuan',
  siteTitle: 'Anyuan — 作品与随笔',
  description: 'Anyuan 的个人主页：独立产品、开源项目、技术笔记与读书随笔。',
  url: 'https://anyuan.github.io',
  author: 'Anyuan',
  tagline: 'Work hard. Be kind. Help others.',
  // 首页简短自我介绍（保持克制，便于随时编辑）
  intro:
    '软件工程师与独立开发者。关注 Apple 平台原生开发、效率工具与个人产品，在这里整理公开发布的作品、技术笔记与读书随笔。',
  // 关于页（/about/）正文段落，可按需要自由增删
  aboutParagraphs: [
    '你好，我是 Anyuan，一名软件工程师与独立开发者。',
    '早年从 iOS 与 Objective-C 起步，写过移动应用、底层调试笔记，也喜欢读 C、Unix 与软件工程方面的经典书。后来转向 Swift、Combine 与原生桌面/移动端工具的开发与探索。',
    '这个网站重新梳理并保留了自 2012 年起发布过的技术笔记与读书随笔，也用来集中展示公开发布的独立产品与开源项目。写作对我而言主要是整理思考、留下记录。',
  ],
  // 关于页“关注方向”列表（可自由调整）
  interests: [
    'Apple 平台原生开发（Swift / SwiftUI / TextKit / Objective-C）',
    '排版引擎、渲染性能与轻量级个人效率工具',
    '读书笔记、编程方法论与技术写作',
  ],
  nav: [
    { label: '首页', href: '/' },
    { label: '作品', href: '/projects/' },
    { label: '文章', href: '/blog/' },
    { label: '关于', href: '/about/' },
  ],
  links: {
    github: 'https://github.com/AnYuan',
    x: 'https://x.com/DongAnyuan',
    linkedin: 'https://www.linkedin.com/in/anyuan-dong-22269635/',
    rss: '/rss.xml',
  },
  socialLinks: [
    {
      label: 'GitHub',
      href: 'https://github.com/AnYuan',
      display: 'github.com/AnYuan',
    },
    {
      label: 'X',
      href: 'https://x.com/DongAnyuan',
      display: 'x.com/DongAnyuan',
    },
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/anyuan-dong-22269635/',
      display: 'linkedin.com/in/anyuan-dong-22269635',
    },
  ],
} as const;
