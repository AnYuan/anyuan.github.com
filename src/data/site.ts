import type { Locale } from '../i18n/config';

export interface ExperienceItem {
  period: string;
  company: string;
  role: string;
  location: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteLocaleContent {
  siteTitle: string;
  description: string;
  intro: string;
  aboutParagraphs: readonly string[];
  experience: readonly ExperienceItem[];
  interests: readonly string[];
  nav: readonly NavItem[];
}

/**
 * 站点共享基础配置（域名统一由 astro.config.mjs 的 `site` 提供）
 */
export const siteConfig = {
  title: 'Anyuan',
  author: 'Anyuan',
  tagline: 'Work hard. Be kind. Help others.',
  links: {
    github: 'https://github.com/AnYuan',
    x: 'https://x.com/DongAnyuan',
    linkedin: 'https://www.linkedin.com/in/anyuan-dong-22269635/',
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

export const siteLocales: Record<Locale, SiteLocaleContent> = {
  zh: {
    siteTitle: 'Anyuan — 作品与随笔',
    description: 'Anyuan 的个人主页：独立产品、开源项目、技术笔记与读书随笔。',
    intro:
      '软件工程师，十余年客户端与移动开发经验，长期深耕 Apple 平台（iOS / macOS）原生开发与效率工具。从东软起步，先后就职于百度、滴滴、戴姆勒等公司，现于微软（苏州）从事软件工程工作；业余打磨独立产品与开源项目，并在这里整理技术笔记与读书随笔。',
    aboutParagraphs: [
      '你好，我是 Anyuan，一名软件工程师，有十余年客户端与移动开发经验，长期关注 Apple 平台（iOS / macOS）原生开发与效率工具。',
      '职业生涯自 2011 年在沈阳东软起步，随后在北京先后就职于 AIA、高德、微博、百度、滴滴与戴姆勒等公司，现于微软（苏州）从事软件工程工作。',
      '早年从 iOS 与 Objective-C 起步，写过移动应用与底层调试笔记，也喜欢读 C、Unix 与软件工程方面的经典书；后来持续在 Swift、Combine 以及原生桌面与移动端工具方向探索。',
      '这个网站整理并保留了自 2012 年起发布过的技术笔记与读书随笔，也用来展示业余打磨并公开发布的独立产品与开源项目。写作对我而言主要是整理思考、留下记录。',
    ],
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
  },
  en: {
    siteTitle: 'Anyuan — Projects & Writing',
    description: 'Personal site of Anyuan: indie products, open-source projects, technical notes, and essays.',
    intro:
      'Software engineer with over a decade in client and mobile development, mostly on native Apple platforms (iOS / macOS) and utility software. I started at Neusoft, worked at Baidu, DiDi, and Daimler, and now work at Microsoft China in Suzhou. After hours I build small indie products, maintain open-source projects, and write notes here.',
    aboutParagraphs: [
      'Hi, I am Anyuan, a software engineer with over ten years of experience in client and mobile development, focused mainly on native Apple platforms (iOS / macOS) and practical tools.',
      'I started my career at Neusoft in Shenyang in 2011, later worked in Beijing at AIA, AutoNavi, Weibo, Baidu, DiDi, and Daimler AG, and currently work as a software engineer at Microsoft China in Suzhou.',
      'My early notes revolved around iOS, Objective-C, low-level debugging, and classic books on C and Unix. Over time my focus expanded into Swift, Combine, and native desktop and mobile tooling.',
      'This site collects technical notes and reading summaries published since 2012, alongside the indie products and open-source projects I build on the side. Mostly I write to think things through and keep a record.',
    ],
    experience: [
      {
        period: '2021 — Present',
        company: 'Microsoft China',
        role: 'Software Engineer',
        location: 'Suzhou',
      },
      {
        period: '2018 — 2021',
        company: 'Daimler AG',
        role: 'iOS Engineer',
        location: 'Beijing',
      },
      {
        period: '2016 — 2018',
        company: 'DiDi',
        role: 'Software Engineer',
        location: 'Beijing',
      },
      {
        period: '2014 — 2016',
        company: 'Baidu',
        role: 'iOS Engineer',
        location: 'Beijing',
      },
      {
        period: '2013 — 2014',
        company: 'AIA · AutoNavi · Weibo',
        role: 'iOS / Software Engineer',
        location: 'Beijing',
      },
      {
        period: '2011 — 2013',
        company: 'Neusoft',
        role: 'Software Engineer',
        location: 'Shenyang',
      },
    ],
    interests: [
      'Native Apple platform development (Swift / SwiftUI / TextKit / Objective-C)',
      'Typesetting engines, rendering performance, and lightweight personal tools',
      'Reading notes, software craft, and technical writing',
    ],
    nav: [
      { label: 'Home', href: '/en/' },
      { label: 'Projects', href: '/en/projects/' },
      { label: 'Blog', href: '/en/blog/' },
      { label: 'About', href: '/en/about/' },
    ],
  },
  de: {
    siteTitle: 'Anyuan — Projekte & Notizen',
    description: 'Persönliche Website von Anyuan: Indie-Produkte, Open-Source-Projekte, technische Notizen und Texte.',
    intro:
      'Softwareentwickler mit über zehn Jahren Erfahrung in der Client- und Mobilentwicklung, Schwerpunkt native Apple-Plattformen (iOS / macOS) und Alltagswerkzeuge. Gestartet bei Neusoft, danach bei Baidu, DiDi und Daimler, heute bei Microsoft China in Suzhou. In der Freizeit baue ich eigene kleine Produkte, pflege Open-Source-Projekte und schreibe hier meine Notizen auf.',
    aboutParagraphs: [
      'Hallo, ich bin Anyuan, Softwareentwickler mit mehr als zehn Jahren Erfahrung in der Client- und Mobilentwicklung – vor allem auf nativen Apple-Plattformen (iOS / macOS) und bei kompakten Werkzeugen.',
      'Angefangen habe ich 2011 bei Neusoft in Shenyang, später arbeitete ich in Peking bei AIA, AutoNavi, Weibo, Baidu, DiDi und Daimler AG. Seit 2021 bin ich als Software Engineer bei Microsoft China in Suzhou tätig.',
      'Früher drehten sich meine Texte um iOS, Objective-C, Debugging sowie Klassiker über C und Unix. Mit den Jahren kamen Swift, Combine und native Werkzeuge für Desktop und Mobilgeräte dazu.',
      'Diese Seite sammelt technische Notizen und Lektüreauszüge seit 2012 sowie die Indie-Produkte und Open-Source-Projekte, an denen ich nebenberuflich arbeite. Schreiben hilft mir vor allem, Gedanken zu sortieren und festzuhalten.',
    ],
    experience: [
      {
        period: '2021 — heute',
        company: 'Microsoft China',
        role: 'Software Engineer',
        location: 'Suzhou',
      },
      {
        period: '2018 — 2021',
        company: 'Daimler AG',
        role: 'iOS Engineer',
        location: 'Peking',
      },
      {
        period: '2016 — 2018',
        company: 'DiDi',
        role: 'Software Engineer',
        location: 'Peking',
      },
      {
        period: '2014 — 2016',
        company: 'Baidu',
        role: 'iOS-Entwickler',
        location: 'Peking',
      },
      {
        period: '2013 — 2014',
        company: 'AIA · AutoNavi · Weibo',
        role: 'iOS- / Softwareentwickler',
        location: 'Peking',
      },
      {
        period: '2011 — 2013',
        company: 'Neusoft',
        role: 'Software Engineer',
        location: 'Shenyang',
      },
    ],
    interests: [
      'Native Entwicklung auf Apple-Plattformen (Swift / SwiftUI / TextKit / Objective-C)',
      'Satz-Engines, Rendering-Performance und schlanke Werkzeuge',
      'Lesenotizen, saubere Programmierpraxis und technisches Schreiben',
    ],
    nav: [
      { label: 'Start', href: '/de/' },
      { label: 'Projekte', href: '/de/projects/' },
      { label: 'Blog', href: '/de/blog/' },
      { label: 'Über', href: '/de/about/' },
    ],
  },
  nl: {
    siteTitle: 'Anyuan — Projecten & Notities',
    description: 'Persoonlijke site van Anyuan: indieproducten, open-sourceprojecten, technische notities en essays.',
    intro:
      'Softwareontwikkelaar met ruim tien jaar ervaring in client- en mobiele ontwikkeling, vooral voor native Apple-platforms (iOS / macOS) en handige tools. Begonnen bij Neusoft, daarna gewerkt bij Baidu, DiDi en Daimler, en nu bij Microsoft China in Suzhou. In mijn vrije tijd bouw ik eigen producten, onderhoud ik open-sourceprojecten en schrijf ik hier notities.',
    aboutParagraphs: [
      'Hoi, ik ben Anyuan, softwareontwikkelaar met ruim tien jaar ervaring in client- en mobiele ontwikkeling, met de nadruk op native Apple-platforms (iOS / macOS) en praktische software.',
      'Mijn loopbaan begon in 2011 bij Neusoft in Shenyang. Daarna werkte ik in Peking bij AIA, AutoNavi, Weibo, Baidu, DiDi en Daimler AG, en inmiddels werk ik bij Microsoft China in Suzhou.',
      'Vroeger schreef ik vooral over iOS, Objective-C, debugging en klassieke boeken over C en Unix. Later verschoof dat naar Swift, Combine en native apps voor desktop en mobiel.',
      'Op deze site verzamel ik technische notities en leesverslagen sinds 2012, samen met de indieproducten en open-sourceprojecten waar ik naast mijn werk aan sleutel. Ik schrijf vooral om gedachten te ordenen en dingen vast te leggen.',
    ],
    experience: [
      {
        period: '2021 — heden',
        company: 'Microsoft China',
        role: 'Software Engineer',
        location: 'Suzhou',
      },
      {
        period: '2018 — 2021',
        company: 'Daimler AG',
        role: 'iOS Engineer',
        location: 'Peking',
      },
      {
        period: '2016 — 2018',
        company: 'DiDi',
        role: 'Software Engineer',
        location: 'Peking',
      },
      {
        period: '2014 — 2016',
        company: 'Baidu',
        role: 'iOS-ontwikkelaar',
        location: 'Peking',
      },
      {
        period: '2013 — 2014',
        company: 'AIA · AutoNavi · Weibo',
        role: 'iOS- / softwareontwikkelaar',
        location: 'Peking',
      },
      {
        period: '2011 — 2013',
        company: 'Neusoft',
        role: 'Software Engineer',
        location: 'Shenyang',
      },
    ],
    interests: [
      'Native Apple-ontwikkeling (Swift / SwiftUI / TextKit / Objective-C)',
      'Zetengines, renderprestaties en lichte persoonlijke tools',
      'Leesnotities, softwarevakmanschap en technisch schrijven',
    ],
    nav: [
      { label: 'Home', href: '/nl/' },
      { label: 'Projecten', href: '/nl/projects/' },
      { label: 'Blog', href: '/nl/blog/' },
      { label: 'Over', href: '/nl/about/' },
    ],
  },
};

export function getSiteLocale(locale: Locale): SiteLocaleContent {
  return siteLocales[locale];
}
