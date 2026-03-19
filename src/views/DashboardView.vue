<template>
  <div class="dashboard" v-if="report">
    <div class="page-header">
      <h2>📊 总览仪表盘</h2>
      <p>团队代码提交规约合规率及关键效能指标</p>
    </div>

    <!-- 指标卡片 -->
    <div class="grid-4">
      <ScoreCard icon="✅" label="合规率" :value="report.convention.commitCompliance.rate" format="percent" color="green" :sub="`${report.convention.commitCompliance.compliant} / ${report.convention.commitCompliance.total} 合规`" />
      <ScoreCard icon="📝" label="总提交" :value="report.meta.analyzedCommits" color="blue" :sub="report.meta.dateRange.from + ' ~ ' + report.meta.dateRange.to" />
      <ScoreCard icon="👥" label="贡献者" :value="report.contributors.length" color="purple" :sub="`最活跃: ${topContributor}`" />
      <ScoreCard icon="📅" label="分析周期" :value="weekCount + ' 周'" color="amber" :sub="`平均 ${avgCommitsPerWeek} 提交/周`" />
    </div>

    <!-- 图表行 -->
    <div class="grid-2" style="margin-top: 24px">
      <div class="card fade-up">
        <div class="card-title">合规趋势（按周）</div>
        <WeeklyTrendLine
          :data="complianceTrend"
          valueKey="rate"
          label="合规率"
          color="#10b981"
          :height="280"
        />
      </div>
      <div class="card fade-up">
        <div class="card-title">提交类型分布</div>
        <TypeDistribution :data="report.convention.typeDistribution" :height="280" />
      </div>
    </div>

    <!-- 最近违规 -->
    <div class="card fade-up" style="margin-top: 24px">
      <div class="card-title">最近违规提交（Top 5）</div>
      <el-table :data="recentViolations" stripe style="width: 100%">
        <el-table-column prop="hash" label="Hash" width="100">
          <template #default="{ row }"><code class="hash-code">{{ row.hash }}</code></template>
        </el-table-column>
        <el-table-column prop="author" label="作者" width="120" />
        <el-table-column prop="date" label="提交时间" width="160">
          <template #default="{ row }">{{ formatDate(row.date) }}</template>
        </el-table-column>
        <el-table-column prop="message" label="提交消息" min-width="300" show-overflow-tooltip />
        <el-table-column label="违规原因" min-width="200">
          <template #default="{ row }">
            <el-tag v-for="(r, i) in row.reasons" :key="i" type="danger" size="small" style="margin: 2px 4px 2px 0">{{ r }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useReport } from '@/composables/useReport'
import ScoreCard from '@/components/ScoreCard.vue'
import WeeklyTrendLine from '@/components/WeeklyTrendLine.vue'
import TypeDistribution from '@/components/TypeDistribution.vue'

const { report } = useReport()

const topContributor = computed(() => {
  if (!report.value) return ''
  return [...report.value.contributors].sort((a, b) => b.commits - a.commits)[0]?.name ?? ''
})

const weekCount = computed(() => report.value?.convention.weeklyTrend.length ?? 0)
const avgCommitsPerWeek = computed(() => {
  if (!report.value) return 0
  const total = report.value.convention.weeklyTrend.reduce((s, w) => s + w.total, 0)
  return Math.round(total / (report.value.convention.weeklyTrend.length || 1))
})

const complianceTrend = computed(() =>
  (report.value?.convention.weeklyTrend ?? []).map(w => ({
    week: w.week,
    rate: w.rate
  }))
)

const recentViolations = computed(() =>
  (report.value?.convention.commitCompliance.violations ?? []).slice(0, 5)
)

function formatDate(d: string) {
  return new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.hash-code {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  color: var(--accent-cyan);
  background: rgba(6, 182, 212, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}
</style>
