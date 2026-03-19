<template>
  <div class="app-layout">
    <aside class="sidebar">
      <div class="sidebar-logo">
        <span class="logo-icon">⚡</span>
        <span class="logo-text">效能看板</span>
      </div>
      <nav class="sidebar-nav">
        <RouterLink
          v-for="item in navItems"
          :key="item.path"
          :to="item.path"
          class="nav-item"
          active-class="nav-active"
        >
          <span class="nav-icon">{{ item.icon }}</span>
          <span class="nav-label">{{ item.label }}</span>
        </RouterLink>
      </nav>
      <div class="sidebar-footer">
        <div class="footer-badge">AI 效能分析</div>
      </div>
    </aside>
    <main class="main-content">
      <header class="top-bar">
        <div class="top-bar-left">
          <span class="repo-badge" v-if="report">
            📂 {{ report.meta.repoPath }}
          </span>
        </div>
        <div class="top-bar-center">
          <div class="analyze-form">
            <input
              v-model="inputPath"
              class="repo-input"
              placeholder="输入 Git 仓库路径，如 D:/projects/my-repo"
              @keyup.enter="handleAnalyze"
            />
            <button class="analyze-btn" :disabled="loading" @click="handleAnalyze">
              {{ loading ? '分析中…' : '🔍 分析' }}
            </button>
          </div>
        </div>
        <div class="top-bar-right" v-if="report">
          <span class="meta-item">📊 {{ report.meta.analyzedCommits }} 提交</span>
          <span class="meta-item">📅 {{ report.meta.dateRange.from }} ~ {{ report.meta.dateRange.to }}</span>
        </div>
      </header>
      <div class="content-area">
        <div v-if="loading" class="loading-state">
          <div class="analyze-scene">
            <!-- 外圈旋转环 -->
            <div class="scan-ring ring-outer"></div>
            <div class="scan-ring ring-inner"></div>
            <!-- 脉冲核心 -->
            <div class="core-pulse"></div>
            <div class="core-icon">⚡</div>
            <!-- 浮动粒子 -->
            <div class="particle" v-for="i in 12" :key="i" :style="particleStyle(i)"></div>
          </div>
          <div class="analyze-text">
            <div class="analyze-title">{{ analyzePhase }}</div>
            <div class="analyze-sub">正在深度扫描 Git 仓库提交记录…</div>
          </div>
          <!-- 分段进度条 -->
          <div class="progress-track">
            <div class="progress-fill"></div>
            <div class="progress-glow"></div>
          </div>
          <!-- 模拟日志 -->
          <div class="log-lines">
            <div class="log-line" v-for="(line, idx) in logLines" :key="idx" :style="{ animationDelay: idx * 0.6 + 's' }">
              <span class="log-prefix">{{ line.icon }}</span> {{ line.text }}
            </div>
          </div>
        </div>
        <div v-else-if="error" class="error-state">⚠️ {{ error }}</div>
        <RouterView v-else />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useReport } from '@/composables/useReport'

const navItems = [
  { path: '/', icon: '📊', label: '总览' },
  { path: '/convention', icon: '📝', label: '规约分析' },
  { path: '/contributors', icon: '👥', label: '团队贡献' },
  { path: '/trends', icon: '📈', label: '变更趋势' },
]

const { report, loading, error, analyzeRepo, loadStaticReport } = useReport()
const inputPath = ref('')

function handleAnalyze() {
  analyzeRepo(inputPath.value)
}

// -- 分析动画逻辑 --
const phases = ['🔍 正在读取提交日志', '📐 正在解析规约合规性', '📊 正在聚合统计数据', '🧮 正在生成可视化报告']
const phaseIndex = ref(0)
let phaseTimer: number | undefined

const analyzePhase = computed(() => phases[phaseIndex.value])

const allLogs: { icon: string; text: string }[] = [
  { icon: '▸', text: '连接 Git 仓库…' },
  { icon: '▸', text: '执行 git log --all --format…' },
  { icon: '▸', text: '解析 commit message 格式…' },
  { icon: '▸', text: '匹配 Conventional Commits 规约…' },
  { icon: '▸', text: '计算类型分布 (feat / fix / docs…)' },
  { icon: '▸', text: '统计代码增删行数…' },
  { icon: '▸', text: '聚合贡献者提交时间分布…' },
  { icon: '▸', text: '生成热力图数据矩阵…' },
  { icon: '▸', text: '排序热点文件 Top 10…' },
  { icon: '✓', text: '数据组装完毕，渲染看板…' },
]
const logLines = ref(allLogs.slice(0, 4))
let logTimer: number | undefined

function particleStyle(i: number) {
  const angle = (i / 12) * 360
  const delay = (i / 12) * 3
  return { '--angle': `${angle}deg`, '--delay': `${delay}s` }
}

watch(loading, (val) => {
  if (val) {
    phaseIndex.value = 0
    logLines.value = allLogs.slice(0, 4)
    let logIdx = 4
    phaseTimer = window.setInterval(() => {
      phaseIndex.value = (phaseIndex.value + 1) % phases.length
    }, 2000)
    logTimer = window.setInterval(() => {
      if (logIdx < allLogs.length) {
        logLines.value = [...logLines.value.slice(-3), allLogs[logIdx++]!]
      }
    }, 1200)
  } else {
    clearInterval(phaseTimer)
    clearInterval(logTimer)
  }
})

onUnmounted(() => {
  clearInterval(phaseTimer)
  clearInterval(logTimer)
})

// 初始尝试加载静态报告（兼容无后端场景）
onMounted(() => {
  if (!report.value) loadStaticReport()
})
</script>

<style scoped>
.app-layout {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* === 侧边栏 === */
.sidebar {
  width: var(--sidebar-width);
  background: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

.sidebar-logo {
  height: var(--header-height);
  display: flex;
  align-items: center;
  padding: 0 20px;
  gap: 10px;
  border-bottom: 1px solid var(--border-color);
}
.logo-icon {
  font-size: 24px;
}
.logo-text {
  font-size: 16px;
  font-weight: 700;
  background: var(--gradient-header);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.sidebar-nav {
  flex: 1;
  padding: 16px 12px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--radius-md);
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all var(--transition-fast);
}
.nav-item:hover {
  background: rgba(59, 130, 246, 0.08);
  color: var(--text-primary);
}
.nav-active {
  background: rgba(59, 130, 246, 0.12) !important;
  color: var(--accent-blue) !important;
  box-shadow: inset 3px 0 0 var(--accent-blue);
}
.nav-icon {
  font-size: 18px;
}
.nav-label {
  font-size: 14px;
}

.sidebar-footer {
  padding: 16px;
  border-top: 1px solid var(--border-color);
}
.footer-badge {
  text-align: center;
  font-size: 11px;
  color: var(--text-muted);
  padding: 6px;
  background: rgba(59, 130, 246, 0.05);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
}

/* === 主内容区 === */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.top-bar {
  height: var(--header-height);
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  padding: 0 20px;
  flex-shrink: 0;
  background: var(--bg-secondary);
}
.top-bar-left {
  flex: 1;
  min-width: 0;
  overflow: hidden;
}
.top-bar-center {
  flex: 0 0 auto;
}
.top-bar-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
  gap: 16px;
}
.analyze-form {
  display: flex;
  gap: 8px;
  align-items: center;
}
.repo-input {
  width: 340px;
  padding: 6px 12px;
  font-size: 13px;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-sm);
  background: var(--bg-primary);
  color: var(--text-primary);
  outline: none;
  transition: border-color var(--transition-fast);
}
.repo-input:focus {
  border-color: var(--accent-blue);
}
.repo-input::placeholder {
  color: var(--text-muted);
}
.analyze-btn {
  padding: 6px 16px;
  font-size: 13px;
  font-weight: 600;
  border: none;
  border-radius: var(--radius-sm);
  background: var(--accent-blue);
  color: #fff;
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.analyze-btn:hover:not(:disabled) {
  filter: brightness(1.15);
}
.analyze-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.repo-badge {
  font-size: 12px;
  color: var(--text-secondary);
  padding: 4px 10px;
  background: rgba(59, 130, 246, 0.06);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  display: inline-block;
}
.meta-item {
  font-size: 12px;
  color: var(--text-muted);
  white-space: nowrap;
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 28px;
}

.error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  font-size: 16px;
  color: var(--text-secondary);
}

/* ========== 炫酷分析动画 ========== */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 28px;
}

/* -- 旋转扫描场景 -- */
.analyze-scene {
  position: relative;
  width: 160px;
  height: 160px;
}

.scan-ring {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid transparent;
}
.ring-outer {
  border-top-color: var(--accent-blue);
  border-right-color: rgba(59, 130, 246, 0.3);
  animation: spin 2s linear infinite;
  filter: drop-shadow(0 0 8px var(--accent-blue));
}
.ring-inner {
  inset: 18px;
  border-bottom-color: #8b5cf6;
  border-left-color: rgba(139, 92, 246, 0.3);
  animation: spin 1.4s linear infinite reverse;
  filter: drop-shadow(0 0 6px #8b5cf6);
}

.core-pulse {
  position: absolute;
  inset: 40px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(59, 130, 246, 0.25), transparent 70%);
  animation: pulse-core 1.8s ease-in-out infinite;
}
.core-icon {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 36px;
  animation: float-icon 2.4s ease-in-out infinite;
}

/* -- 浮动粒子 -- */
.particle {
  position: absolute;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--accent-blue);
  top: 50%;
  left: 50%;
  animation: orbit 3s linear infinite;
  animation-delay: var(--delay);
  opacity: 0;
}
.particle:nth-child(odd) {
  background: #8b5cf6;
  width: 3px;
  height: 3px;
}

/* -- 文字 -- */
.analyze-text {
  text-align: center;
}
.analyze-title {
  font-size: 18px;
  font-weight: 700;
  background: linear-gradient(90deg, var(--accent-blue), #8b5cf6, #ec4899);
  background-size: 200% auto;
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  animation: gradient-shift 3s linear infinite;
}
.analyze-sub {
  margin-top: 6px;
  font-size: 13px;
  color: var(--text-muted);
  letter-spacing: 1px;
}

/* -- 进度条 -- */
.progress-track {
  width: 320px;
  height: 3px;
  background: rgba(255,255,255,0.06);
  border-radius: 4px;
  position: relative;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  width: 0%;
  border-radius: 4px;
  background: linear-gradient(90deg, var(--accent-blue), #8b5cf6, #ec4899);
  animation: progress-run 8s ease-in-out forwards;
}
.progress-glow {
  position: absolute;
  top: -2px;
  width: 60px;
  height: 7px;
  border-radius: 4px;
  background: radial-gradient(ellipse, rgba(59, 130, 246, 0.6), transparent);
  animation: glow-slide 2s ease-in-out infinite;
}

/* -- 模拟日志 -- */
.log-lines {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-family: 'Courier New', Consolas, monospace;
  font-size: 12px;
  color: var(--text-muted);
  min-height: 80px;
}
.log-line {
  animation: fade-in-up 0.5s ease both;
  opacity: 0;
}
.log-prefix {
  color: var(--accent-green, #22c55e);
  margin-right: 4px;
}

/* ========== Keyframes ========== */
@keyframes spin {
  to { transform: rotate(360deg); }
}
@keyframes pulse-core {
  0%, 100% { transform: scale(0.85); opacity: 0.4; }
  50% { transform: scale(1.15); opacity: 0.8; }
}
@keyframes float-icon {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-6px); }
}
@keyframes orbit {
  0% {
    opacity: 0;
    transform: rotate(var(--angle)) translateX(50px) scale(0);
  }
  20% { opacity: 1; transform: rotate(var(--angle)) translateX(65px) scale(1); }
  80% { opacity: 0.6; transform: rotate(calc(var(--angle) + 180deg)) translateX(75px) scale(0.6); }
  100% { opacity: 0; transform: rotate(calc(var(--angle) + 360deg)) translateX(50px) scale(0); }
}
@keyframes gradient-shift {
  to { background-position: 200% center; }
}
@keyframes progress-run {
  0% { width: 0%; }
  15% { width: 18%; }
  40% { width: 45%; }
  65% { width: 68%; }
  85% { width: 88%; }
  100% { width: 96%; }
}
@keyframes glow-slide {
  0% { left: -60px; }
  100% { left: 100%; }
}
@keyframes fade-in-up {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
