<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { Contributor } from '@/types/report'

const props = defineProps<{
  data: Contributor[]
  height?: number
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const typeColors: Record<string, string> = {
  feat: '#3b82f6', fix: '#ef4444', docs: '#f59e0b', refactor: '#8b5cf6',
  chore: '#64748b', style: '#ec4899', test: '#10b981', perf: '#06b6d4',
  build: '#a855f7', ci: '#14b8a6',
}

function render() {
  if (!chartRef.value || !props.data?.length) return
  if (!chart) chart = echarts.init(chartRef.value)
  const sorted = [...props.data].sort((a, b) => b.commits - a.commits)
  const names = sorted.map(c => c.name)
  const allTypes = new Set<string>()
  sorted.forEach(c => Object.keys(c.typeBreakdown).forEach(t => allTypes.add(t)))
  const series = [...allTypes].map(type => ({
    name: type,
    type: 'bar' as const,
    stack: 'total',
    emphasis: { focus: 'series' as const },
    itemStyle: { color: typeColors[type] ?? '#64748b' },
    data: sorted.map(c => c.typeBreakdown[type] ?? 0),
  }))
  chart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9' } },
    legend: { type: 'scroll', bottom: 0, textStyle: { color: '#94a3b8', fontSize: 12 }, pageTextStyle: { color: '#94a3b8' } },
    grid: { top: 10, right: 20, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: names, axisLabel: { color: '#94a3b8', fontSize: 12 }, axisLine: { lineStyle: { color: '#1e293b' } }, axisTick: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
    series
  })
}

onMounted(render)
watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
