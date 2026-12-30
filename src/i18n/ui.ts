import type { Locale } from './config';

export type PostCategory = '技术' | '读书' | '随笔';

export interface UiMessages {
  nav: {
    mainLabel: string;
    switchTheme: string;
    switchLanguage: string;
  };
  home: {
    viewProjects: string;
    readPosts: string;
    featuredProjects: string;
    allProjects: string;
    recentPosts: string;
    allPosts: string;
    fallbackNotice: string;
  };
  projects: {
    pageTitle: string;
    metaTitle: string;
    metaDescription: string;
    subtitle: string;
  };
  about: {
    pageTitle: string;
    metaTitle: string;
    metaDescription: string;
    experienceHeading: string;
    fullResume: string;
    interestsHeading: string;
    linksHeading: string;
    projectsLinkLabel: string;
    rssLinkLabel: string;
  };
  blog: {
    pageTitle: string;
    metaTitle: string;
    metaDescription: (count: number) => string;
    subtitle: (count: number) => string;
    fallbackMetaDescription: (zhCount: number) => string;
    fallbackSubtitle: (zhCount: number) => string;
    filterLabel: string;
    allCategory: string;
    categories: Record<PostCategory, string>;
    tagCloudLabel: string;
    countSingular: string;
    countPlural: string;
    formatCount: (count: number) => string;
    originalArchiveHeading: (count: number) => string;
    originalArchiveNote: string;
  };
  post: {
    readingTime: (minutes: number) => string;
    tocLabel: string;
    tocAriaLabel: string;
    adjacentNavLabel: string;
    newerPost: string;
    olderPost: string;
  };
  tag: {
    metaTitle: (name: string) => string;
    metaDescription: (name: string, count: number) => string;
    subtitle: (count: number) => string;
    backToAllPosts: string;
  };
  notFound: {
    title: string;
    description: string;
    heading: string;
    message: string;
    backHome: string;
    browsePosts: string;
    viewProjects: string;
  };
}

export const ui: Record<Locale, UiMessages> = {
  zh: {
    nav: {
      mainLabel: '主导航',
      switchTheme: '切换明暗主题',
      switchLanguage: '切换语言',
    },
    home: {
      viewProjects: '查看作品',
      readPosts: '阅读文章',
      featuredProjects: '精选作品',
      allProjects: '全部作品 →',
      recentPosts: '近期文章',
      allPosts: '全部文章 →',
      fallbackNotice: '',
    },
    projects: {
      pageTitle: '作品',
      metaTitle: '作品 — Anyuan',
      metaDescription: 'Anyuan 公开发布的独立产品、开源项目与技术实验。',
      subtitle: '公开发布的独立产品、开源组件，以及长期关注的实验与学习仓库。',
    },
    about: {
      pageTitle: '关于',
      metaTitle: '关于 — Anyuan',
      metaDescription: '关于 Anyuan：个人介绍、工作经历、关注方向与公开链接。',
      experienceHeading: '经历',
      fullResume: '完整履历见 LinkedIn ↗',
      interestsHeading: '关注方向',
      linksHeading: '链接',
      projectsLinkLabel: '作品列表：',
      rssLinkLabel: 'RSS 订阅：',
    },
    blog: {
      pageTitle: '文章',
      metaTitle: '文章 — Anyuan',
      metaDescription: (count) => `自 2012 年以来的 ${count} 篇技术笔记、读书摘要与个人随笔。`,
      subtitle: (count) => `共 ${count} 篇记录，涵盖 Apple 平台开发、系统基础、读书笔记与个人随笔。`,
      fallbackMetaDescription: (zhCount) => `共 ${zhCount} 篇中文原创文章。`,
      fallbackSubtitle: (zhCount) => `共 ${zhCount} 篇记录。`,
      filterLabel: '按分类筛选',
      allCategory: '全部',
      categories: {
        技术: '技术',
        读书: '读书',
        随笔: '随笔',
      },
      tagCloudLabel: '标签索引',
      countSingular: ' 篇',
      countPlural: ' 篇',
      formatCount: (count) => `${count} 篇`,
      originalArchiveHeading: (count) => `中文历史归档（${count} 篇）`,
      originalArchiveNote: '以下早期文章暂无译文，直接链接至中文原址。',
    },
    post: {
      readingTime: (minutes) => `约 ${minutes} 分钟阅读`,
      tocLabel: '目录',
      tocAriaLabel: '文章目录',
      adjacentNavLabel: '相邻文章',
      newerPost: '← 较新一篇',
      olderPost: '较早一篇 →',
    },
    tag: {
      metaTitle: (name) => `标签：${name} — Anyuan`,
      metaDescription: (name, count) => `共 ${count} 篇带有“${name}”标签的文章。`,
      subtitle: (count) => `共 ${count} 篇文章`,
      backToAllPosts: '返回全部文章',
    },
    notFound: {
      title: '页面未找到 — Anyuan',
      description: '请求的页面不存在或已迁移。',
      heading: '页面未找到',
      message: '你访问的地址可能已移动或不再存在。可以从这里继续：',
      backHome: '返回首页',
      browsePosts: '浏览文章',
      viewProjects: '查看作品',
    },
  },
  en: {
    nav: {
      mainLabel: 'Main navigation',
      switchTheme: 'Toggle color theme',
      switchLanguage: 'Switch language',
    },
    home: {
      viewProjects: 'Projects',
      readPosts: 'Blog',
      featuredProjects: 'Selected Projects',
      allProjects: 'All projects →',
      recentPosts: 'Recent Writing',
      allPosts: 'All posts →',
      fallbackNotice:
        'Selected English translations are on the way. In the meantime, recent posts below link directly to the Chinese originals.',
    },
    projects: {
      pageTitle: 'Projects',
      metaTitle: 'Projects — Anyuan',
      metaDescription: 'Public indie products, open-source libraries, and experiments by Anyuan.',
      subtitle: 'Public indie products, open-source components, and ongoing experiments.',
    },
    about: {
      pageTitle: 'About',
      metaTitle: 'About — Anyuan',
      metaDescription: 'About Anyuan: background, work experience, focus areas, and public links.',
      experienceHeading: 'Experience',
      fullResume: 'Full history on LinkedIn ↗',
      interestsHeading: 'Focus Areas',
      linksHeading: 'Links',
      projectsLinkLabel: 'Projects: ',
      rssLinkLabel: 'RSS feed: ',
    },
    blog: {
      pageTitle: 'Blog',
      metaTitle: 'Blog — Anyuan',
      metaDescription: (count) => `${count} technical notes, reading summaries, and essays.`,
      subtitle: (count) =>
        `${count} ${count === 1 ? 'post' : 'posts'} covering Apple platforms, systems fundamentals, reading notes, and essays.`,
      fallbackMetaDescription: (zhCount) =>
        `Selected English translations coming soon. Browse ${zhCount} original Chinese posts.`,
      fallbackSubtitle: (zhCount) =>
        `Selected English translations are on the way. All ${zhCount} original Chinese posts are listed below.`,
      filterLabel: 'Filter by category',
      allCategory: 'All',
      categories: {
        技术: 'Tech',
        读书: 'Reading',
        随笔: 'Essays',
      },
      tagCloudLabel: 'Tags',
      countSingular: ' post',
      countPlural: ' posts',
      formatCount: (count) => `${count} ${count === 1 ? 'post' : 'posts'}`,
      originalArchiveHeading: (count) =>
        `Original Chinese archive (${count} ${count === 1 ? 'post' : 'posts'})`,
      originalArchiveNote: 'Earlier posts without an English translation link directly to the Chinese originals.',
    },
    post: {
      readingTime: (minutes) => `${minutes} min read`,
      tocLabel: 'Contents',
      tocAriaLabel: 'Table of contents',
      adjacentNavLabel: 'Adjacent posts',
      newerPost: '← Newer post',
      olderPost: 'Older post →',
    },
    tag: {
      metaTitle: (name) => `Tag: ${name} — Anyuan`,
      metaDescription: (name, count) => `${count} ${count === 1 ? 'post' : 'posts'} tagged "${name}".`,
      subtitle: (count) => `${count} ${count === 1 ? 'post' : 'posts'}`,
      backToAllPosts: 'All posts',
    },
    notFound: {
      title: 'Page Not Found — Anyuan',
      description: 'The requested page does not exist or has moved.',
      heading: 'Page not found',
      message: 'This URL may have moved or no longer exists. You can continue from here:',
      backHome: 'Back home',
      browsePosts: 'Browse posts',
      viewProjects: 'View projects',
    },
  },
  de: {
    nav: {
      mainLabel: 'Hauptnavigation',
      switchTheme: 'Farbschema wechseln',
      switchLanguage: 'Sprache wechseln',
    },
    home: {
      viewProjects: 'Projekte',
      readPosts: 'Blog',
      featuredProjects: 'Ausgewählte Projekte',
      allProjects: 'Alle Projekte →',
      recentPosts: 'Aktuelle Beiträge',
      allPosts: 'Alle Beiträge →',
      fallbackNotice:
        'Ausgewählte deutsche Übersetzungen sind in Vorbereitung. Die aktuellen Beiträge unten führen direkt zu den chinesischen Originalen.',
    },
    projects: {
      pageTitle: 'Projekte',
      metaTitle: 'Projekte — Anyuan',
      metaDescription: 'Öffentliche Indie-Produkte, Open-Source-Bibliotheken und Experimente von Anyuan.',
      subtitle: 'Veröffentlichte Indie-Produkte, Open-Source-Komponenten und laufende Experimente.',
    },
    about: {
      pageTitle: 'Über',
      metaTitle: 'Über — Anyuan',
      metaDescription: 'Über Anyuan: Werdegang, Berufserfahrung, Schwerpunkte und öffentliche Links.',
      experienceHeading: 'Stationen',
      fullResume: 'Vollständiger Lebenslauf auf LinkedIn ↗',
      interestsHeading: 'Schwerpunkte',
      linksHeading: 'Links',
      projectsLinkLabel: 'Projekte: ',
      rssLinkLabel: 'RSS-Feed: ',
    },
    blog: {
      pageTitle: 'Blog',
      metaTitle: 'Blog — Anyuan',
      metaDescription: (count) => `${count} technische Notizen, Lesenotizen und Essays.`,
      subtitle: (count) =>
        `${count} ${count === 1 ? 'Beitrag' : 'Beiträge'} zu Apple-Plattformen, Systemgrundlagen, Lesenotizen und Gedanken.`,
      fallbackMetaDescription: (zhCount) =>
        `Ausgewählte deutsche Übersetzungen folgen bald. Alle ${zhCount} chinesischen Originalbeiträge sind hier verlinkt.`,
      fallbackSubtitle: (zhCount) =>
        `Ausgewählte deutsche Übersetzungen sind in Vorbereitung. Unten sind alle ${zhCount} chinesischen Originalbeiträge verlinkt.`,
      filterLabel: 'Nach Kategorie filtern',
      allCategory: 'Alle',
      categories: {
        技术: 'Technik',
        读书: 'Lektüre',
        随笔: 'Notizen',
      },
      tagCloudLabel: 'Schlagwörter',
      countSingular: ' Beitrag',
      countPlural: ' Beiträge',
      formatCount: (count) => `${count} ${count === 1 ? 'Beitrag' : 'Beiträge'}`,
      originalArchiveHeading: (count) =>
        `Chinesisches Originalarchiv (${count} ${count === 1 ? 'Beitrag' : 'Beiträge'})`,
      originalArchiveNote: 'Ältere Beiträge ohne deutsche Übersetzung führen direkt zum chinesischen Original.',
    },
    post: {
      readingTime: (minutes) => `Ca. ${minutes} Min. Lesezeit`,
      tocLabel: 'Inhalt',
      tocAriaLabel: 'Inhaltsverzeichnis',
      adjacentNavLabel: 'Benachbarte Beiträge',
      newerPost: '← Neuerer Beitrag',
      olderPost: 'Älterer Beitrag →',
    },
    tag: {
      metaTitle: (name) => `Tag: ${name} — Anyuan`,
      metaDescription: (name, count) =>
        `${count} ${count === 1 ? 'Beitrag' : 'Beiträge'} mit dem Tag „${name}“.`,
      subtitle: (count) => `${count} ${count === 1 ? 'Beitrag' : 'Beiträge'}`,
      backToAllPosts: 'Alle Beiträge',
    },
    notFound: {
      title: 'Seite nicht gefunden — Anyuan',
      description: 'Die angeforderte Seite existiert nicht oder wurde verschoben.',
      heading: 'Seite nicht gefunden',
      message: 'Diese Adresse wurde möglicherweise verschoben oder entfernt. Hier geht es weiter:',
      backHome: 'Zur Startseite',
      browsePosts: 'Beiträge lesen',
      viewProjects: 'Projekte ansehen',
    },
  },
  nl: {
    nav: {
      mainLabel: 'Hoofdnavigatie',
      switchTheme: 'Thema wisselen',
      switchLanguage: 'Taal wisselen',
    },
    home: {
      viewProjects: 'Projecten',
      readPosts: 'Blog',
      featuredProjects: 'Uitgelichte projecten',
      allProjects: 'Alle projecten →',
      recentPosts: 'Recente artikelen',
      allPosts: 'Alle artikelen →',
      fallbackNotice:
        'Geselecteerde Nederlandse vertalingen zijn onderweg. De recente artikelen hieronder linken direct naar de Chinese originelen.',
    },
    projects: {
      pageTitle: 'Projecten',
      metaTitle: 'Projecten — Anyuan',
      metaDescription: 'Publieke indieproducten, open-sourcebibliotheken en experimenten van Anyuan.',
      subtitle: 'Gepubliceerde indieproducten, open-sourcecomponenten en lopende experimenten.',
    },
    about: {
      pageTitle: 'Over',
      metaTitle: 'Over — Anyuan',
      metaDescription: 'Over Anyuan: achtergrond, werkervaring, aandachtsgebieden en links.',
      experienceHeading: 'Ervaring',
      fullResume: 'Volledig overzicht op LinkedIn ↗',
      interestsHeading: 'Aandachtsgebieden',
      linksHeading: 'Links',
      projectsLinkLabel: 'Projecten: ',
      rssLinkLabel: 'RSS-feed: ',
    },
    blog: {
      pageTitle: 'Blog',
      metaTitle: 'Blog — Anyuan',
      metaDescription: (count) => `${count} technische notities, leesnotities en essays.`,
      subtitle: (count) =>
        `${count} ${count === 1 ? 'artikel' : 'artikelen'} over Apple-platforms, systeemgrondslagen, leesnotities en overpeinzingen.`,
      fallbackMetaDescription: (zhCount) =>
        `Geselecteerde Nederlandse vertalingen volgen binnenkort. Bekijk ${zhCount} oorspronkelijke Chinese artikelen.`,
      fallbackSubtitle: (zhCount) =>
        `Geselecteerde Nederlandse vertalingen zijn onderweg. Hieronder staan alle ${zhCount} oorspronkelijke Chinese artikelen.`,
      filterLabel: 'Filter op categorie',
      allCategory: 'Alle',
      categories: {
        技术: 'Techniek',
        读书: 'Lezen',
        随笔: 'Notities',
      },
      tagCloudLabel: 'Tags',
      countSingular: ' artikel',
      countPlural: ' artikelen',
      formatCount: (count) => `${count} ${count === 1 ? 'artikel' : 'artikelen'}`,
      originalArchiveHeading: (count) =>
        `Oorspronkelijk Chinees archief (${count} ${count === 1 ? 'artikel' : 'artikelen'})`,
      originalArchiveNote: 'Oudere artikelen zonder Nederlandse vertaling linken direct naar het Chinese origineel.',
    },
    post: {
      readingTime: (minutes) => `Ongeveer ${minutes} min leestijd`,
      tocLabel: 'Inhoud',
      tocAriaLabel: 'Inhoudsopgave',
      adjacentNavLabel: 'Aangrenzende artikelen',
      newerPost: '← Nieuwer artikel',
      olderPost: 'Ouder artikel →',
    },
    tag: {
      metaTitle: (name) => `Tag: ${name} — Anyuan`,
      metaDescription: (name, count) =>
        `${count} ${count === 1 ? 'artikel' : 'artikelen'} met tag "${name}".`,
      subtitle: (count) => `${count} ${count === 1 ? 'artikel' : 'artikelen'}`,
      backToAllPosts: 'Alle artikelen',
    },
    notFound: {
      title: 'Pagina niet gevonden — Anyuan',
      description: 'De opgevraagde pagina bestaat niet of is verplaatst.',
      heading: 'Pagina niet gevonden',
      message: 'Dit adres is mogelijk verplaatst of verwijderd. Ga hier verder:',
      backHome: 'Naar home',
      browsePosts: 'Artikelen lezen',
      viewProjects: 'Projecten bekijken',
    },
  },
};
