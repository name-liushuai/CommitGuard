# CommitLens 🔍

> 基于规约编程的 Git 提交分析看板 — 将团队提交规范转化为可执行、可度量、可追踪的工程实践

## ✨ 功能特性

- **规约即配置** — 提交格式检测规则集中在 `convention.config.json`，零硬编码
- **在线实时分析** — 输入仓库路径即可实时触发分析，无需手动跑脚本
- **4 页可视化看板** — 总览 · 规约分析 · 团队贡献 · 变更趋势
- **8 种图表类型** — 环形图、折线图、玫瑰图、柱状图、热力图等
- **深色科技风** — 暗色主题 + 发光卡片 + 渐变大数字 + 入场动画

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 一键启动前后端
npm run dev:all
```

浏览器打开 http://localhost:5173 ，在顶栏输入 Git 仓库路径，点击「分析」即可查看结果。

### 其他启动方式

```bash
# 仅启动后端 API 服务
npm run server

# 仅启动前端看板
npm run dev

# 使用 CLI 生成静态报告
node analyzer/index.mjs --repo "目标仓库路径" --output public/sample-report.json
```

## 📊 看板页面

| 页面 | 内容 |
|------|------|
| **总览** | 合规率、总提交、贡献者数、类型分布、合规趋势 |
| **规约分析** | 逐条规则通过率、合规/违规双折线、违规记录表 |
| **团队贡献** | 贡献者排行、代码增删量、提交时间热力图 |
| **变更趋势** | 代码变更趋势、提交频率、热点文件 Top 10 |

## 🛠 技术栈

Vue 3 + TypeScript + Vite + ECharts + Element Plus + Express

## 📁 项目结构

```
├── analyzer/                   # CLI 分析引擎（独立命令行工具）
│   ├── index.mjs               # CLI 主入口
│   └── convention.config.json  # 规约配置
├── server/                     # Express 后端服务
│   ├── index.mjs               # API 服务入口
│   └── analyzer.mjs            # 分析引擎模块（核心逻辑）
├── src/                        # Vue 3 看板
│   ├── views/                  # 4 个页面视图
│   ├── components/             # 9 个可复用组件
│   ├── composables/            # 数据加载（useReport）
│   └── style.css               # 设计系统
├── docs/                       # 项目文档
│   ├── design.md               # 需求分析 + 架构设计
│   └── dev-log.md              # AI 辅助开发记录
└── public/
    └── sample-report.json      # 静态报告（降级方案）
```

## 📜 License

MIT
