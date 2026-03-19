# CommitLens 设计文档

## 1. 项目背景与需求分析

### 1.1 问题陈述

在团队协作开发中，Git 提交信息的规范性直接影响代码审查效率、变更日志生成和项目可追溯性。然而：

- **规范难落地**：团队虽然约定了 Conventional Commits 规范，但缺乏可视化的衡量手段，规范沦为"口头约定"
- **合规难度量**：管理者无法快速了解团队的提交规范执行情况，无法有针对性地辅导
- **趋势难追踪**：无法看到团队在提交规范上的改善或退化趋势

### 1.2 目标

构建一个**基于规约编程思想**的 Git 提交分析工具，将团队提交规范从"口头约定"转化为：

- **可执行**：规约通过配置文件定义，分析引擎自动检测
- **可度量**：合规率、违规原因、类型分布等指标一目了然
- **可追踪**：按周统计趋势，持续观察规范执行的演变

### 1.3 核心使用场景

| 场景 | 用户 | 操作 |
|------|------|------|
| 团队规范审计 | 技术 Leader | 输入仓库路径 → 查看合规率和违规详情 |
| 个人自检 | 开发者 | 分析自己负责的仓库，检查提交规范性 |
| 持续改善 | 团队 | 定期分析，观察合规率趋势变化 |

---

## 2. 规约编程思想

### 2.1 什么是规约编程

规约编程（Programming by Contract / Convention-based Programming）的核心思想是：**将规则和约束从代码逻辑中提取出来，定义为独立的、可配置的契约**。这使得：

- 规则可以独立于业务代码进行修改
- 规则的检测逻辑与规则定义解耦
- 不同团队可以通过修改配置适配自己的规范

### 2.2 在本项目中的实践

CommitLens 的核心规约体现在 `convention.config.json` 中：

```json
{
  "commitMessage": {
    "pattern": "^(feat|fix|docs|style|refactor|perf|test|chore|build|ci)(\\(.+\\))?!?:\\s.+",
    "types": { "feat": "新功能", "fix": "修复", ... },
    "maxSubjectLength": 72,
    "requireScope": false
  },
  "branchNaming": {
    "pattern": "^(feature|bugfix|hotfix|release|chore|main|master|develop)/?.+$"
  },
  "analysis": {
    "maxCommitsToAnalyze": 1000,
    "excludeAuthors": [],
    "excludeMergeCommits": true
  }
}
```

**设计原则：**

1. **规约即配置** — 提交格式、类型定义、主题长度限制等全部外化为 JSON 配置，分析引擎零硬编码
2. **引擎与规约解耦** — 分析引擎只读取配置并按配置检测，不包含任何特定团队的规范假设
3. **可扩展** — 新增检测规则只需扩展配置字段和引擎对应逻辑，不影响现有功能

### 2.3 规约驱动的数据流

```
convention.config.json (规约定义)
        ↓
  分析引擎 (读取规约 → 检测 Git 日志)
        ↓
  report.json (分析结果)
        ↓
  Vue 看板 (可视化呈现)
```

每一层只依赖上一层的**契约接口**（JSON Schema），而非具体实现。

---

## 3. 系统架构

### 3.1 整体架构

```
┌─────────────────────────────────────────────────┐
│                  浏览器（Vue 3 看板）               │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────┐ │
│  │ 总览页面  │ │ 规约分析 │ │ 团队贡献 │ │ 趋势 │ │
│  └──────────┘ └──────────┘ └──────────┘ └──────┘ │
│                     ↕ HTTP API                    │
├─────────────────────────────────────────────────┤
│              Express 后端服务                      │
│    POST /api/analyze  →  分析引擎模块              │
│    GET  /api/convention → 规约配置                 │
├─────────────────────────────────────────────────┤
│              分析引擎（核心模块）                    │
│    Git Log 解析 → 规约检测 → 统计聚合              │
├─────────────────────────────────────────────────┤
│            convention.config.json                 │
│              （规约契约定义）                        │
└─────────────────────────────────────────────────┘
```

### 3.2 技术选型

| 层级 | 技术 | 选型理由 |
|------|------|----------|
| 前端 | Vue 3 + TypeScript + ECharts | 组合式 API 开发效率高，ECharts 图表生态成熟 |
| UI 库 | Element Plus | 企业级组件库，表格/布局开箱即用 |
| 构建 | Vite | 开发体验好，HMR 极快 |
| 后端 | Express | 轻量、成熟，适合这类工具型 API |
| 分析引擎 | Node.js + git CLI | 直接调用 git 命令，零外部依赖 |

---

## 4. 核心模块设计

### 4.1 分析引擎 (`server/analyzer.mjs`)

**职责**：读取 Git 仓库日志，按规约配置检测合规性，输出结构化报告。

**核心函数**：

| 函数 | 功能 |
|------|------|
| `analyzeRepo(repoPath, config)` | 主函数，执行完整分析流程 |
| `getGitLog(repoPath, maxCommits)` | 解析 git log 输出 |
| `getGitDiffStats(repoPath, maxCommits)` | 解析代码变更统计 |
| `checkCommit(message, config)` | 按规约检测单条提交的合规性 |

**输出契约**（`Report` 类型）：

```typescript
interface Report {
  meta: { generatedAt, repoPath, analyzedCommits, dateRange }
  convention: { commitCompliance, typeDistribution, weeklyTrend }
  contributors: Contributor[]
  trends: { weekly, hotFiles }
}
```

### 4.2 后端服务 (`server/index.mjs`)

**职责**：提供 HTTP API，使前端能实时触发分析。

| 接口 | 方法 | 功能 |
|------|------|------|
| `/api/analyze` | POST | 接收仓库路径，返回分析报告 |
| `/api/convention` | GET | 返回当前规约配置 |

### 4.3 前端看板 (`src/`)

**4 个页面视图**：

| 页面 | 组件 | 数据源 |
|------|------|--------|
| 总览 Dashboard | ScoreCard, CompliancePie, TypeDistribution, WeeklyTrendLine | report.convention, report.meta |
| 规约分析 | CompliancePie, WeeklyTrendLine, ViolationTable | report.convention |
| 团队贡献 | ContributorBar, CommitHeatmap | report.contributors |
| 变更趋势 | WeeklyTrendLine, HotFilesRank | report.trends |

**数据管理**：`useReport` composable 统一管理报告数据的加载状态，组件通过组合式 API 消费数据。
