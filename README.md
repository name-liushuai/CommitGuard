# CommitLens 🔍

> 基于规约编程的 Git 提交分析看板 — 将团队提交规范转化为可执行、可度量、可追踪的工程实践

## ✨ 功能特性

- **规约即配置** — 提交格式检测规则集中在 `convention.config.json`，零硬编码
- **零依赖分析引擎** — Node.js CLI 解析 `git log`，自动检测 Conventional Commits 合规性
- **4 页可视化看板** — 总览 · 规约分析 · 团队贡献 · 变更趋势
- **8 种图表类型** — 环形图、折线图、玫瑰图、柱状图、热力图等
- **深色科技风** — 暗色主题 + 发光卡片 + 渐变大数字 + 入场动画

## 🚀 快速开始

```bash
# 安装依赖
npm install

# 分析目标仓库（生成 report.json）
node analyzer/index.mjs --repo "目标仓库路径" --output public/sample-report.json

# 启动看板
npm run dev
```

浏览器打开 http://localhost:5173 查看分析结果。

## 📊 看板页面

| 页面 | 内容 |
|------|------|
| **总览** | 合规率、总提交、贡献者数、类型分布、合规趋势 |
| **规约分析** | 逐条规则通过率、合规/违规双折线、违规记录表 |
| **团队贡献** | 贡献者排行、代码增删量、提交时间热力图 |
| **变更趋势** | 代码变更趋势、提交频率、热点文件 Top 10 |

## 🛠 技术栈

Vue 3 + TypeScript + Vite + ECharts 5 + Element Plus

## 📁 项目结构

```
├── analyzer/                   # 分析引擎（独立 CLI）
│   ├── index.mjs               # 主入口
│   └── convention.config.json  # 规约配置
├── src/                        # Vue 3 看板
│   ├── views/                  # 4 个页面视图
│   ├── components/             # 8 个可复用图表组件
│   ├── composables/            # 数据加载
│   └── style.css               # 设计系统
└── public/
    └── sample-report.json      # 分析报告
```

## 📜 License

MIT
