import type { Locale } from '../i18n/config';

export type ProjectGroup = 'product' | 'open-source' | 'experiment';

export interface Project {
  name: string;
  summary: Record<Locale, string>;
  url: string;
  group: ProjectGroup;
  featured: boolean;
  tech: string[];
  badge?: Record<Locale, string>;
  linkLabel: string;
}

export const projectGroupLabels: Record<Locale, Record<ProjectGroup, string>> = {
  zh: {
    product: '独立产品',
    'open-source': '开源项目',
    experiment: '实验与参考',
  },
  en: {
    product: 'Indie Products',
    'open-source': 'Open Source',
    experiment: 'Experiments & Reference',
  },
  de: {
    product: 'Indie-Produkte',
    'open-source': 'Open Source',
    experiment: 'Experimente & Referenzen',
  },
  nl: {
    product: 'Indieproducten',
    'open-source': 'Open source',
    experiment: 'Experimenten & naslag',
  },
};

/**
 * 公开作品与开源项目清单（/ 和 /projects/ 页面数据源）
 * 仅收录已公开的产品官网与公开 GitHub 仓库。
 */
export const projects: Project[] = [
  {
    name: 'QFrame 3D',
    summary: {
      zh: '兼容 Quadro（方宝）模块化攀爬架的 3D 分步搭建工具，涵盖 490+ 款经典与原创造型、Web 免装即开与 iPhone / iPad 原生通用版（支持隔空手势操控与 Apple Silicon Mac 运行）、本地 .qdf 解析及中英德荷四语支持。',
      en: 'Step-by-step 3D building guide compatible with Quadro modular climbing frames. Includes 490+ classic and original models, a zero-install web app plus a universal iPhone / iPad native app (with air gestures and Apple Silicon Mac support), local .qdf parsing, and four languages (ZH / EN / DE / NL).',
      de: 'Schritt-für-Schritt-3D-Bauanleitung für modulare Quadro-Klettergerüste. Enthält 490+ klassische und eigene Modelle, eine Web-App ohne Installation sowie eine universelle iPhone-/iPad-App (mit Luftgesten und Unterstützung für Apple Silicon Macs), lokales .qdf-Parsing und vier Sprachen (ZH / EN / DE / NL).',
      nl: 'Stapsgewijze 3D-bouwhandleiding voor modulaire Quadro-klimrekken. Bevat 490+ klassieke en eigen modellen, een webapp zonder installatie en een universele iPhone-/iPad-app (met luchtgebaren en ondersteuning voor Apple Silicon Macs), lokale .qdf-weergave en vier talen (ZH / EN / DE / NL).',
    },
    url: 'https://qframe3d.com',
    group: 'product',
    featured: true,
    tech: ['Web', 'WebGL', 'Swift', 'iOS / iPadOS', '3D'],
    badge: {
      zh: '独立产品',
      en: 'Indie Product',
      de: 'Indie-Produkt',
      nl: 'Indieproduct',
    },
    linkLabel: 'qframe3d.com',
  },
  {
    name: 'Visual Equations',
    summary: {
      zh: '代码驱动的双语可视化科普视频工程，基于 Remotion（React + TypeScript）与 Blender Cycles 硬件光追构建 4K60 动画与仿真管线，持续更新《金钱心理学》与《AI前沿》系列长片。',
      en: 'Code-driven bilingual visual explainer channel built with Remotion (React + TypeScript) and Blender Cycles ray tracing for 4K60 animation and simulation pipelines, covering The Psychology of Money and AI Frontiers series.',
      de: 'Code-gesteuerter zweisprachiger Wissenskanal mit einer 4K60-Animations- und Simulationspipeline auf Basis von Remotion (React + TypeScript) und Blender Cycles Raytracing – mit Reihen zu The Psychology of Money und AI Frontiers.',
      nl: 'Codegedreven tweetalig uitlegkanaal met een 4K60-animatie- en simulatiepipeline op basis van Remotion (React + TypeScript) en Blender Cycles raytracing, met series over The Psychology of Money en AI Frontiers.',
    },
    url: 'https://www.youtube.com/@VisualEquations',
    group: 'product',
    featured: true,
    tech: ['Remotion', 'TypeScript', 'Blender Cycles'],
    badge: {
      zh: '视频工程',
      en: 'Video Project',
      de: 'Videoprojekt',
      nl: 'Videoproject',
    },
    linkLabel: 'YouTube',
  },
  {
    name: 'MarkdownKit',
    summary: {
      zh: '面向 Apple 平台的原生高性能 Markdown 渲染库，基于 swift-markdown 与 TextKit 实现原生排版布局。',
      en: 'Native Markdown rendering library for Apple platforms, built on swift-markdown and TextKit.',
      de: 'Native Markdown-Rendering-Bibliothek für Apple-Plattformen auf Basis von swift-markdown und TextKit.',
      nl: 'Native Markdown-renderbibliotheek voor Apple-platforms, gebouwd met swift-markdown en TextKit.',
    },
    url: 'https://github.com/AnYuan/MarkdownKit',
    group: 'open-source',
    featured: true,
    tech: ['Swift', 'TextKit', 'Apple Platforms'],
    linkLabel: 'GitHub',
  },
  {
    name: 'MarkdownViewer',
    summary: {
      zh: '基于 SwiftUI 与 MarkdownKit 构建的轻量级 macOS 原生 Markdown 阅读器。',
      en: 'Lightweight native macOS Markdown reader built with SwiftUI and MarkdownKit.',
      de: 'Schlanker nativer macOS-Markdown-Reader, gebaut mit SwiftUI und MarkdownKit.',
      nl: 'Lichte native macOS Markdown-lezer, gebouwd met SwiftUI en MarkdownKit.',
    },
    url: 'https://github.com/AnYuan/MarkdownViewer',
    group: 'open-source',
    featured: true,
    tech: ['SwiftUI', 'macOS'],
    linkLabel: 'GitHub',
  },
  {
    name: 'pi-swift',
    summary: {
      zh: 'TypeScript 项目 pi-mono 的 Swift 原生重实现，采用严格对等优先（parity-first）的迁移策略。',
      en: 'Native Swift reimplementation of the TypeScript project pi-mono, following a parity-first migration approach.',
      de: 'Native Swift-Neuimplementierung des TypeScript-Projekts pi-mono mit striktem Parity-First-Ansatz.',
      nl: 'Native Swift-herimplementatie van het TypeScript-project pi-mono, met een parity-first aanpak.',
    },
    url: 'https://github.com/AnYuan/pi-swift',
    group: 'open-source',
    featured: true,
    tech: ['Swift'],
    linkLabel: 'GitHub',
  },
  {
    name: 'AYPanel',
    summary: {
      zh: '仿 iOS 10 地图抽屉交互的 Objective-C 面板组件，实现抽屉拖拽手势与内部列表滚动之间的平滑过渡。',
      en: 'Objective-C drawer component modeled after iOS 10 Maps, coordinating pan gestures smoothly with nested scroll views.',
      de: 'Objective-C-Drawer-Komponente nach dem Vorbild von iOS 10 Karten mit nahtlosem Übergang zwischen Ziehgesten und internem Scrollen.',
      nl: 'Objective-C-paneelcomponent geïnspireerd op iOS 10 Kaarten, met vloeiende overgang tussen sleepgebaren en intern scrollen.',
    },
    url: 'https://github.com/AnYuan/AYPanel',
    group: 'open-source',
    featured: true,
    tech: ['Objective-C', 'iOS'],
    linkLabel: 'GitHub',
  },
  {
    name: 'flash-moe',
    summary: {
      zh: '探索在轻量笔记本上本地运行大参数 MoE 模型的实验项目；Fork 自 danveloper/flash-moe，并持续补充 KV 压缩、布局清单与基准测试工具。',
      en: 'Experiment in running large MoE models locally on modest laptops. Forked from danveloper/flash-moe with added KV compression, layout manifests, and benchmarking tools.',
      de: 'Experiment, große MoE-Modelle lokal auf schlanken Laptops auszuführen. Fork von danveloper/flash-moe, ergänzt um KV-Kompression, Layout-Manifeste und Benchmarks.',
      nl: 'Experiment om grote MoE-modellen lokaal op lichte laptops te draaien. Fork van danveloper/flash-moe, uitgebreid met KV-compressie, lay-outmanifesten en benchmarks.',
    },
    url: 'https://github.com/AnYuan/flash-moe',
    group: 'experiment',
    featured: true,
    tech: ['Objective-C', 'LLM'],
    badge: {
      zh: 'Fork · 扩展',
      en: 'Fork · Extended',
      de: 'Fork · erweitert',
      nl: 'Fork · uitgebreid',
    },
    linkLabel: 'GitHub',
  },
  {
    name: 'A-GUIDE-TO-iOS-ANIMATION',
    summary: {
      zh: '《A GUIDE TO iOS ANIMATION》一书配套动画示例代码仓库，Fork 自 KittenYang，用作 iOS 动画实现参考。',
      en: 'Companion animation sample repository for A GUIDE TO iOS ANIMATION, forked from KittenYang as an iOS animation reference.',
      de: 'Beispiel-Repository zum Buch A GUIDE TO iOS ANIMATION, als Fork von KittenYang zur Referenz für iOS-Animationen.',
      nl: 'Voorbeeldrepository bij het boek A GUIDE TO iOS ANIMATION, geforkt van KittenYang als naslagwerk voor iOS-animaties.',
    },
    url: 'https://github.com/AnYuan/A-GUIDE-TO-iOS-ANIMATION',
    group: 'experiment',
    featured: false,
    tech: ['Objective-C', 'iOS'],
    badge: {
      zh: 'Fork · 参考',
      en: 'Fork · Reference',
      de: 'Fork · Referenz',
      nl: 'Fork · naslag',
    },
    linkLabel: 'GitHub',
  },
];
