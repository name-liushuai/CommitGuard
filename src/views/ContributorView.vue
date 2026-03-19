<template>
  <div class="contributor-view" v-if="report">
    <div class="page-header">
      <h2>👥 团队贡献统计</h2>
      <p>贡献排行、合规率对比与提交时间热力图</p>
    </div>

    <!-- 贡献堆叠柱状图 -->
    <div class="card fade-up">
      <div class="card-title">贡献排行（按提交类型堆叠）</div>
      <ContributorBar :data="report.contributors" :height="320" />
    </div>

    <!-- 合规率排行 + 代码量 -->
    <div class="grid-2" style="margin-top: 24px">
      <div class="card fade-up">
        <div class="card-title">合规率排行</div>
        <div class="compliance-rank">
          <div class="rank-item" v-for="c in sortedByCompliance" :key="c.name">
            <div class="rank-header">
              <span class="rank-name">{{ c.name }}</span>
              <span class="rank-rate" :class="c.complianceRate >= 0.9 ? 'good' : c.complianceRate >= 0.8 ? 'warn' : 'bad'">
                {{ (c.complianceRate * 100).toFixed(1) }}%
              </span>
            </div>
            <div class="progress-bar">
              <div class="fill" :style="{ width: c.complianceRate * 100 + '%', background: c.complianceRate >= 0.9 ? 'var(--accent-green)' : c.complianceRate >= 0.8 ? 'var(--accent-amber)' : 'var(--accent-red)' }"></div>
            </div>
            <div class="rank-detail">
              {{ c.compliantCommits }} / {{ c.commits }} 合规
            </div>
          </div>
        </div>
      </div>
      <div class="card fade-up">
        <div class="card-title">代码量贡献</div>
        <div class="code-stats">
          <div class="code-item" v-for="c in sortedByLines" :key="c.name">
            <div class="code-name">{{ c.name }}</div>
            <div class="code-bars">
              <div class="code-bar added" :style="{ width: (c.linesAdded / maxLines * 100) + '%' }">
                +{{ c.linesAdded.toLocaleString() }}
              </div>
              <div class="code-bar deleted" :style="{ width: (c.linesDeleted / maxLines * 100) + '%' }">
                -{{ c.linesDeleted.toLocaleString() }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 热力图 -->
    <div class="card fade-up" style="margin-top: 24px">
      <div class="card-title">提交时间热力图（周 × 小时）</div>
      <CommitHeatmap :data="report.contributors" :height="260" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useReport } from '@/composables/useReport'
import ContributorBar from '@/components/ContributorBar.vue'
import CommitHeatmap from '@/components/CommitHeatmap.vue'

const { report } = useReport()

const sortedByCompliance = computed(() =>
  [...(report.value?.contributors ?? [])].sort((a, b) => b.complianceRate - a.complianceRate)
)

const sortedByLines = computed(() =>
  [...(report.value?.contributors ?? [])].sort((a, b) => (b.linesAdded + b.linesDeleted) - (a.linesAdded + a.linesDeleted))
)

const maxLines = computed(() =>
  Math.max(...(report.value?.contributors ?? []).map(c => c.linesAdded), 1)
)
</script>

<style scoped>
.compliance-rank {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.rank-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}
.rank-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}
.rank-rate {
  font-size: 14px;
  font-weight: 700;
}
.rank-rate.good { color: var(--accent-green); }
.rank-rate.warn { color: var(--accent-amber); }
.rank-rate.bad { color: var(--accent-red); }
.rank-detail {
  font-size: 11px;
  color: var(--text-muted);
  margin-top: 4px;
}

.code-stats {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.code-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.code-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-primary);
}
.code-bars {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.code-bar {
  height: 20px;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  display: flex;
  align-items: center;
  padding: 0 8px;
  min-width: 60px;
  transition: width var(--transition-slow);
}
.code-bar.added {
  background: linear-gradient(90deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.6));
  color: var(--accent-green);
}
.code-bar.deleted {
  background: linear-gradient(90deg, rgba(239, 68, 68, 0.3), rgba(239, 68, 68, 0.6));
  color: var(--accent-red);
}
</style>
