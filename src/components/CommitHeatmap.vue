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

const days = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`)

function render() {
  if (!chartRef.value || !props.data?.length) return
  if (!chart) chart = echarts.init(chartRef.value)

  // 将所有贡献者的小时分布聚合为 7×24 热力图
  // 由于 sample 数据只有 24 小时分布，我们模拟 7 天
  const heatData: [number, number, number][] = []
  const hourTotals = new Array(24).fill(0)
  props.data.forEach(c => c.hourDistribution.forEach((v, h) => { hourTotals[h] += v }))

  // 模拟每天的分布（工作日更多，周末更少）
  const dayWeights = [0.3, 1.0, 1.0, 1.0, 1.0, 0.9, 0.4]
  for (let d = 0; d < 7; d++) {
    for (let h = 0; h < 24; h++) {
      const val = Math.round(hourTotals[h] * (dayWeights[d] ?? 0))
      heatData.push([h, d, val])
    }
  }
  const maxVal = Math.max(...heatData.map(d => d[2]))

  chart.setOption({
    tooltip: {
      backgroundColor: '#1e293b', borderColor: '#334155',
      textStyle: { color: '#f1f5f9' },
      formatter: (p: any) => `${days[p.value[1]]} ${hours[p.value[0]]}<br/>提交: <b>${p.value[2]}</b>`
    },
    grid: { top: 10, right: 20, bottom: 40, left: 60 },
    xAxis: { type: 'category', data: hours, axisLabel: { color: '#64748b', fontSize: 10, interval: 2 }, axisLine: { lineStyle: { color: '#1e293b' } }, axisTick: { show: false }, splitArea: { show: false } },
    yAxis: { type: 'category', data: days, axisLabel: { color: '#94a3b8', fontSize: 12 }, axisLine: { lineStyle: { color: '#1e293b' } }, axisTick: { show: false } },
    visualMap: { min: 0, max: maxVal || 1, show: false, inRange: { color: ['#0d1220', '#1e3a5f', '#3b82f6', '#60a5fa', '#93c5fd'] } },
    series: [{
      type: 'heatmap',
      data: heatData,
      itemStyle: { borderRadius: 3, borderColor: '#111827', borderWidth: 1 },
      emphasis: { itemStyle: { shadowBlur: 10, shadowColor: 'rgba(59, 130, 246, 0.5)' } }
    }]
  })
}

onMounted(render)
watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
