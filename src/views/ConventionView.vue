<template>
  <div class="convention-view" v-if="report">
    <div class="page-header">
      <h2>📝 提交规约分析</h2>
      <p>基于 Conventional Commits 规范的合规检测与违规追踪</p>
    </div>

    <!-- 上方：环形图 + 统计摘要 -->
    <div class="grid-2">
      <div class="card fade-up">
        <div class="card-title">合规概览</div>
        <CompliancePie
          :compliant="report.convention.commitCompliance.compliant"
          :total="report.convention.commitCompliance.total"
          :height="280"
        />
      </div>
      <div class="card fade-up">
        <div class="card-title">规约规则检测结果</div>
        <div class="rules-list">
          <div class="rule-item" v-for="rule in rules" :key="rule.name">
            <div class="rule-header">
              <span class="rule-name">{{ rule.name }}</span>
              <span class="rule-rate" :class="rule.rate >= 0.9 ? 'good' : rule.rate >= 0.7 ? 'warn' : 'bad'">
                {{ (rule.rate * 100).toFixed(1) }}%
              </span>
            </div>
            <div class="progress-bar">
              <div class="fill" :style="{ width: rule.rate * 100 + '%', background: rule.rate >= 0.9 ? 'var(--accent-green)' : rule.rate >= 0.7 ? 'var(--accent-amber)' : 'var(--accent-red)' }"></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 周趋势 -->
    <div class="card fade-up" style="margin-top: 24px">
      <div class="card-title">每周合规率趋势</div>
      <WeeklyTrendLine
        :data="weeklyData"
        valueKey="compliant"
        label="合规"
        color="#10b981"
        secondKey="violated"
        secondLabel="违规"
        secondColor="#ef4444"
        :height="260"
      />
    </div>

    <!-- 违规列表 -->
    <div class="card fade-up" style="margin-top: 24px">
      <div class="card-title">违规记录（共 {{ report.convention.commitCompliance.violations.length }} 条）</div>
      <ViolationTable :violations="report.convention.commitCompliance.violations" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useReport } from '@/composables/useReport'
import CompliancePie from '@/components/CompliancePie.vue'
import WeeklyTrendLine from '@/components/WeeklyTrendLine.vue'
import ViolationTable from '@/components/ViolationTable.vue'

const { report } = useReport()

// 模拟规则级别的检测结果
const rules = computed(() => {
  if (!report.value) return []
  const v = report.value.convention.commitCompliance.violations
  const total = report.value.convention.commitCompliance.total

  // 统计各类违规
  const counts: Record<string, number> = {}
  v.forEach(item => item.reasons.forEach(r => { counts[r] = (counts[r] ?? 0) + 1 }))

  return [
    { name: '类型前缀（feat/fix/…）', rate: 1 - (counts['缺少类型前缀'] ?? 0) / total },
    { name: '主题长度 ≤ 72 字符', rate: 1 - (counts['主题超过 72 字符'] ?? 0) / total },
    { name: 'Conventional Commits 格式', rate: 1 - (counts['不符合 Conventional Commits 格式'] ?? 0) / total },
    { name: '大小写规范', rate: 1 - (counts['类型前缀应为小写'] ?? 0) / total },
    { name: '有意义的主题', rate: 1 - (counts['主题无意义'] ?? 0) / total },
    { name: '非过短主题', rate: 1 - (counts['主题过短'] ?? 0) / total },
    { name: '冒号格式', rate: 1 - (counts['缺少冒号后的空格'] ?? 0) / total },
  ].sort((a, b) => a.rate - b.rate)
})

const weeklyData = computed(() =>
  (report.value?.convention.weeklyTrend ?? []).map(w => ({
    week: w.week,
    compliant: w.compliant,
    violated: w.total - w.compliant,
  }))
)
</script>

<style scoped>
.rules-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.rule-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 6px;
}
.rule-name {
  font-size: 13px;
  color: var(--text-primary);
}
.rule-rate {
  font-size: 13px;
  font-weight: 600;
}
.rule-rate.good { color: var(--accent-green); }
.rule-rate.warn { color: var(--accent-amber); }
.rule-rate.bad { color: var(--accent-red); }
</style>
