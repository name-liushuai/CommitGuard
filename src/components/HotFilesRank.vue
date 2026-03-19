<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'
import type { HotFile } from '@/types/report'

const props = defineProps<{
  data: HotFile[]
  height?: number
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

function render() {
  if (!chartRef.value || !props.data?.length) return
  if (!chart) chart = echarts.init(chartRef.value)
  const sorted = [...props.data].sort((a, b) => a.changes - b.changes)
  const names = sorted.map(f => {
    const parts = f.path.split('/')
    return parts.length > 2 ? '…/' + parts.slice(-2).join('/') : f.path
  })
  chart.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9' }, formatter: (p: any) => { const item = Array.isArray(p) ? p[0] : p; if (!item) return ''; return `${sorted[item.dataIndex]?.path ?? ''}<br/>变更: <b>${item.value}</b> 次` } },
    grid: { top: 10, right: 30, bottom: 10, left: 140 },
    xAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b' } },
    yAxis: { type: 'category', data: names, axisLabel: { color: '#94a3b8', fontSize: 11, width: 130, overflow: 'truncate' }, axisLine: { lineStyle: { color: '#1e293b' } }, axisTick: { show: false } },
    series: [{
      type: 'bar',
      data: sorted.map((f, i) => ({
        value: f.changes,
        itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [{ offset: 0, color: '#3b82f6' }, { offset: 1, color: '#8b5cf6' }]), borderRadius: [0, 4, 4, 0] }
      })),
      barWidth: 16,
      label: { show: true, position: 'right', color: '#94a3b8', fontSize: 11, formatter: '{c} 次' }
    }]
  })
}

onMounted(render)
watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
