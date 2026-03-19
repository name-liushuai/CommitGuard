# 架构设计文档

## 系统架构

```mermaid
flowchart TB
    subgraph CLI["分析引擎 (Node.js CLI)"]
        G[git log] --> P[解析器]
        C[convention.config.json] --> V[规约检测器]
        P --> V
        V --> R[report.json]
    end

    subgraph WEB["Vue 3 看板"]
        R --> L[useReport composable]
        L --> D[DashboardView]
        L --> CV[ConventionView]
        L --> CT[ContributorView]
        L --> TV[TrendView]
    end

    subgraph COMP["组件层"]
        D --> SC[ScoreCard]
        D --> WTL[WeeklyTrendLine]
        D --> TD[TypeDistribution]
        CV --> CP[CompliancePie]
        CV --> VT[ViolationTable]
        CT --> CB[ContributorBar]
        CT --> CH[CommitHeatmap]
        TV --> HF[HotFilesRank]
    end
```

## 技术选型

| 层级 | 选型 | 理由 |
|------|------|------|
| 前端框架 | Vue 3 + TypeScript + Vite | 团队技术栈，类型安全 |
| 图表库 | ECharts 5 | 折线图、饼图、热力图、柱状图全覆盖 |
| UI 组件 | Element Plus | 表格、标签、筛选器 |
| Git 解析 | Node.js 脚本 (`git log --format`) | 零依赖，简单可靠 |
| 样式 | CSS Variables + 现代 CSS | 轻量，支持主题切换 |

## 数据流

1. **离线分析**：`node analyzer/index.mjs --repo <path>` → 生成 `report.json`
2. **在线展示**：Vue 看板通过 `fetch('/sample-report.json')` 加载报告数据
3. **组件消费**：`useReport()` composable 提供全局单例数据，各视图和组件响应式消费

## 目录结构

```
copy-product/
├── analyzer/                   # 分析引擎（独立 CLI）
│   ├── index.mjs               # 主入口
│   └── convention.config.json  # 规约配置
├── src/                        # Vue 3 看板
│   ├── views/                  # 4 个页面视图
│   ├── components/             # 8 个可复用组件
│   ├── composables/            # 数据加载 composable
│   ├── types/                  # TypeScript 类型
│   ├── router/                 # 路由配置
│   └── style.css               # 设计系统
└── public/
    └── sample-report.json      # 示例数据
```

## 关键设计决策

1. **分析引擎与看板解耦**：CLI 独立产出 JSON，前端只负责展示，职责清晰
2. **规约即配置**：所有检测规则集中在 `convention.config.json`，不硬编码
3. **composable 单例**：`useReport` 全局只加载一次，避免多页面重复请求
4. **ECharts 组件化**：每种图表封装为独立 Vue 组件，props 驱动，可复用
