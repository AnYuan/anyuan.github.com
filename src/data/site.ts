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
    '软件工程师，十余年客户端与移动开发经验，长期深耕 Apple 平台（iOS / macOS）原生开发与效率工具。从东软起步，先后就职于百度、滴滴、戴姆勒等公司，现于微软（苏州）从事软件工程工作；业余打磨独立产品与开源项目，并在这里整理技术笔记与读书随笔。',
  // 关于页（/about/）正文段落，可按需要自由增删
  aboutParagraphs: [
    '你好，我是 Anyuan，一名软件工程师，有十余年客户端与移动开发经验，长期关注 Apple 平台（iOS / macOS）原生开发与效率工具。',
    '职业生涯自 2011 年在沈阳东软起步，随后在北京先后就职于 AIA、高德、微博、百度、滴滴与戴姆勒等公司，现于微软（苏州）从事软件工程工作。',
    '早年从 iOS 与 Objective-C 起步，写过移动应用与底层调试笔记，也喜欢读 C、Unix 与软件工程方面的经典书；后来持续在 Swift、Combine 以及原生桌面与移动端工具方向探索。',
    '这个网站整理并保留了自 2012 年起发布过的技术笔记与读书随笔，也用来展示业余打磨并公开发布的独立产品与开源项目。写作对我而言主要是整理思考、留下记录。',
  ],
  // 关于页“经历”列表（简洁呈现，完整履历见 LinkedIn）
  experience: [
    {
      period: '2021 — 至今',
      company: '微软（中国）',
      role: '软件工程师',
      location: '苏州',
    },
    {
      period: '2018 — 2021',
      company: 'Daimler AG',
      role: 'iOS Engineer',
      location: '北京',
    },
    {
      period: '2016 — 2018',
      company: '滴滴（DiDi）',
      role: '工程师',
      location: '北京',
    },
    {
      period: '2014 — 2016',
      company: '百度（Baidu）',
      role: 'iOS 开发',
      location: '北京',
    },
    {
      period: '2013 — 2014',
      company: 'AIA · 高德 · 微博',
      role: 'iOS / 软件工程师',
      location: '北京',
    },
    {
      period: '2011 — 2013',
      company: '东软（Neusoft）',
      role: 'Software Engineer',
      location: '沈阳',
    },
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
