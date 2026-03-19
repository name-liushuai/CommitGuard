# CommitLens 🔍

> 基于**规约编程**的 Git 提交分析看板 — 将团队提交规范转化为可执行、可度量、可追踪的工程实践

---

## ✨ 核心亮点

| 特性 | 说明 |
|------|------|
| 🧩 **规约即配置** | 检测规则集中在 `convention.config.json`，团队可自定义，引擎零硬编码 |
| ⚡ **在线实时分析** | 输入仓库路径即可一键触发，秒级出报告，无需手动跑脚本 |
| 📊 **4 页可视化看板** | 总览仪表盘 · 规约分析 · 团队贡献 · 变更趋势 |
| 🎨 **深色科技风 UI** | 暗色主题 + 发光卡片 + 渐变大数字 + 炫酷扫描加载动画 |
| 🔌 **REST API** | Express 后端开箱即用，可集成到 CI/CD 或其他工具链 |

---

## 🚀 快速开始

```bash
# 1. 安装依赖
npm install

# 2. 一键启动（前端 + 后端）
npm run dev:all
```

浏览器打开 http://localhost:5173 → 在顶栏输入 Git 仓库路径 → 点击 **🔍 分析** → 查看结果

<details>
<summary>📌 其他启动方式</summary>

```bash
# 仅启动后端 API
npm run server

# 仅启动前端
npm run dev

# CLI 模式：生成静态报告文件
node analyzer/index.mjs --repo "仓库路径" --output public/sample-report.json
```

</details>

---

## 📊 看板页面

| 页面 | 关键指标 |
|------|----------|
| **📊 总览** | 合规率、总提交数、贡献者数、类型分布饼图、合规趋势折线 |
| **📝 规约分析** | 逐条规则通过率、合规/违规双折线、违规记录表（支持搜索筛选） |
| **👥 团队贡献** | 贡献者排行、代码增删量、提交时间热力图 |
| **📈 变更趋势** | 代码变更折线、提交频率统计、热点文件 Top 10 |

---

## 🧠 规约编程思想

本项目的核心设计理念是**规约编程**（Convention-based Programming）：

```
convention.config.json (规约定义)
        ↓
  分析引擎 (读取规约 → 检测 Git 日志)
        ↓
  report.json (结构化报告)
        ↓
  Vue 看板 (可视化呈现)
```

- **规约外化** — Conventional Commits 格式、类型定义、长度限制全部在 JSON 配置中定义
- **引擎通用化** — 分析引擎不包含任何特定团队的规范假设，只按配置检测
- **可扩展** — 新增规则只需修改配置，不改代码

> 详见 [设计文档](docs/design.md) 和 [开发过程记录](docs/dev-log.md)

---

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | Vue 3 + TypeScript + Vite |
| 图表 | ECharts |
| UI 组件 | Element Plus |
| 后端 | Express + Node.js |
| 分析引擎 | git CLI 解析，零外部依赖 |

---

## 📁 项目结构

```
CommitLens/
├── analyzer/                   # CLI 分析引擎
│   ├── index.mjs               # CLI 主入口
│   └── convention.config.json  # 规约配置（核心契约）
├── server/                     # Express 后端
│   ├── index.mjs               # API 服务入口
│   └── analyzer.mjs            # 分析引擎模块
├── src/                        # Vue 3 前端
│   ├── views/                  # 4 页视图
│   ├── components/             # 9 个可复用组件
│   ├── composables/            # useReport 数据层
│   ├── types/                  # TypeScript 类型定义
│   └── style.css               # 设计系统
├── docs/                       # 项目文档
│   ├── design.md               # 需求分析 + 架构设计
│   └── dev-log.md              # AI 辅助开发记录
└── public/                     # 静态资源
    └── sample-report.json      # 静态报告（降级方案）
```

---

## 📜 License

MIT
