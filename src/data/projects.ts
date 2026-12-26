export type ProjectGroup = 'product' | 'open-source' | 'experiment';

export interface Project {
  name: string;
  summary: string;
  url: string;
  group: ProjectGroup;
  featured: boolean;
  tech: string[];
  badge?: string;
  linkLabel: string;
}

export const projectGroupLabels: Record<ProjectGroup, string> = {
  product: '独立产品',
  'open-source': '开源项目',
  experiment: '实验与参考',
};

/**
 * 公开作品与开源项目清单（/ 和 /projects/ 页面数据源）
 * 仅收录已公开的产品官网与公开 GitHub 仓库。
 */
export const projects: Project[] = [
  {
    name: 'QFrame 3D',
    summary:
      '兼容 Quadro（方宝）模块化攀爬架的 3D 分步搭建工具，涵盖 530+ 款经典与原创造型、Web 免装即开与 iPhone / iPad 原生通用版（支持隔空手势操控与 Apple Silicon Mac 运行）、本地 .qdf 解析及中英德荷四语支持。',
    url: 'https://qframe3d.com',
    group: 'product',
    featured: true,
    tech: ['Web', 'WebGL', 'Swift', 'iOS / iPadOS', '3D'],
    badge: '独立产品',
    linkLabel: 'qframe3d.com',
  },
  {
    name: 'Visual Equations',
    summary:
      '代码驱动的双语可视化科普视频工程，基于 Remotion（React + TypeScript）与 Blender Cycles 硬件光追构建 4K60 动画与仿真管线，持续更新《金钱心理学》与《AI前沿》系列长片。',
    url: 'https://www.youtube.com/@VisualEquations',
    group: 'product',
    featured: true,
    tech: ['Remotion', 'TypeScript', 'Blender Cycles'],
    badge: '视频工程',
    linkLabel: 'YouTube',
  },
  {
    name: 'MarkdownKit',
    summary:
      '面向 Apple 平台的原生高性能 Markdown 渲染库，基于 swift-markdown 与 TextKit 实现原生排版布局。',
    url: 'https://github.com/AnYuan/MarkdownKit',
    group: 'open-source',
    featured: true,
    tech: ['Swift', 'TextKit', 'Apple Platforms'],
    linkLabel: 'GitHub',
  },
  {
    name: 'MarkdownViewer',
    summary:
      '基于 SwiftUI 与 MarkdownKit 构建的轻量级 macOS 原生 Markdown 阅读器。',
    url: 'https://github.com/AnYuan/MarkdownViewer',
    group: 'open-source',
    featured: true,
    tech: ['SwiftUI', 'macOS'],
    linkLabel: 'GitHub',
  },
  {
    name: 'pi-swift',
    summary:
      'TypeScript 项目 pi-mono 的 Swift 原生重实现，采用严格对等优先（parity-first）的迁移策略。',
    url: 'https://github.com/AnYuan/pi-swift',
    group: 'open-source',
    featured: true,
    tech: ['Swift'],
    linkLabel: 'GitHub',
  },
  {
    name: 'AYPanel',
    summary:
      '仿 iOS 10 地图抽屉交互的 Objective-C 面板组件，实现抽屉拖拽手势与内部列表滚动之间的平滑过渡。',
    url: 'https://github.com/AnYuan/AYPanel',
    group: 'open-source',
    featured: true,
    tech: ['Objective-C', 'iOS'],
    linkLabel: 'GitHub',
  },
  {
    name: 'flash-moe',
    summary:
      '探索在轻量笔记本上本地运行大参数 MoE 模型的实验项目；Fork 自 danveloper/flash-moe，并持续补充 KV 压缩、布局清单与基准测试工具。',
    url: 'https://github.com/AnYuan/flash-moe',
    group: 'experiment',
    featured: true,
    tech: ['Objective-C', 'LLM'],
    badge: 'Fork · 扩展',
    linkLabel: 'GitHub',
  },
  {
    name: 'A-GUIDE-TO-iOS-ANIMATION',
    summary:
      '《A GUIDE TO iOS ANIMATION》一书配套动画示例代码仓库，Fork 自 KittenYang，用作 iOS 动画实现参考。',
    url: 'https://github.com/AnYuan/A-GUIDE-TO-iOS-ANIMATION',
    group: 'experiment',
    featured: false,
    tech: ['Objective-C', 'iOS'],
    badge: 'Fork · 参考',
    linkLabel: 'GitHub',
  },
];
