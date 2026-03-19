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
        <div class="top-bar-info">
          <span class="repo-badge" v-if="report">
            📂 {{ report.meta.repoPath }}
          </span>
        </div>
        <div class="top-bar-meta" v-if="report">
          <span class="meta-item">
            📊 {{ report.meta.analyzedCommits }} 提交
          </span>
          <span class="meta-item">
            📅 {{ report.meta.dateRange.from }} ~ {{ report.meta.dateRange.to }}
          </span>
        </div>
      </header>
      <div class="content-area">
        <div v-if="loading" class="loading-state">加载中…</div>
        <div v-else-if="error" class="error-state">⚠️ {{ error }}</div>
        <RouterView v-else />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { useReport } from '@/composables/useReport'

const navItems = [
  { path: '/', icon: '📊', label: '总览' },
  { path: '/convention', icon: '📝', label: '规约分析' },
  { path: '/contributors', icon: '👥', label: '团队贡献' },
  { path: '/trends', icon: '📈', label: '变更趋势' },
]

const { report, loading, error } = useReport()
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
  justify-content: space-between;
  padding: 0 28px;
  flex-shrink: 0;
  background: var(--bg-secondary);
}
.repo-badge {
  font-size: 13px;
  color: var(--text-secondary);
  padding: 4px 12px;
  background: rgba(59, 130, 246, 0.06);
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-color);
}
.top-bar-meta {
  display: flex;
  gap: 16px;
}
.meta-item {
  font-size: 12px;
  color: var(--text-muted);
}

.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 28px;
}

.loading-state, .error-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  font-size: 16px;
  color: var(--text-secondary);
}
</style>
