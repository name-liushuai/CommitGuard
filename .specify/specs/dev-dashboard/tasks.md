# 任务清单

## 状态说明
- ✅ 已完成 | 🔄 进行中 | ⬜ 待开始

---

## P1 基础设施

- ✅ T1.1 Git 初始化 + .gitignore
- ✅ T1.2 Vite + Vue 3 + TypeScript 项目脚手架
- ✅ T1.3 安装依赖（ECharts, Element Plus, vue-router）
- ✅ T1.4 创建规约配置 `analyzer/convention.config.json`
- ✅ T1.5 创建类型定义 `src/types/report.ts`

## P2 分析引擎

- ✅ T2.1 实现 CLI 主流程（参数解析 + Git log 读取）
- ✅ T2.2 实现规约检测逻辑（Conventional Commits 格式校验）
- ✅ T2.3 实现贡献者统计 + 周趋势聚合
- ✅ T2.4 实现 diff stats 解析（代码行数 + 热点文件）
- ✅ T2.5 生成示例数据 `public/sample-report.json`

## P3 设计系统

- ✅ T3.1 CSS Variables 色板定义（深色科技风）
- ✅ T3.2 卡片系统 + 渐变大数字样式
- ✅ T3.3 入场动画（fadeUp）
- ✅ T3.4 Element Plus 暗色覆盖
- ✅ T3.5 布局壳 `AppLayout.vue`（侧边栏 + 顶栏）
- ✅ T3.6 路由配置（4 个页面）

## P4 核心组件

- ✅ T4.1 `ScoreCard.vue` — 指标卡片
- ✅ T4.2 `useReport.ts` — 数据加载 composable
- ✅ T4.3 `CompliancePie.vue` — 合规环形图
- ✅ T4.4 `TypeDistribution.vue` — 提交类型玫瑰图
- ✅ T4.5 `WeeklyTrendLine.vue` — 通用折线图
- ✅ T4.6 `ContributorBar.vue` — 贡献者柱状图
- ✅ T4.7 `CommitHeatmap.vue` — 时间热力图
- ✅ T4.8 `HotFilesRank.vue` — 热点文件排行
- ✅ T4.9 `ViolationTable.vue` — 违规记录表格

## P5 页面开发

- ✅ T5.1 `DashboardView.vue` — 总览仪表盘
- ✅ T5.2 `ConventionView.vue` — 规约分析页
- ✅ T5.3 `ContributorView.vue` — 团队贡献页
- ✅ T5.4 `TrendView.vue` — 变更趋势页

## P6 联调验证

- ✅ T6.1 修复 Vite 7 版本兼容性（降级至 v6）
- ✅ T6.2 修复 TypeScript 编译错误
- ✅ T6.3 `vue-tsc --build` 类型检查通过
- ✅ T6.4 `vite build` 生产构建通过
- ✅ T6.5 浏览器验证 4 个页面渲染正确
- ✅ T6.6 Git 提交
