<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data: Record<string, number>
  height?: number
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#06b6d4', '#ef4444', '#ec4899', '#14b8a6', '#a855f7', '#f97316']

function render() {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const entries = Object.entries(props.data).sort((a, b) => b[1] - a[1])
  chart.setOption({
    tooltip: { trigger: 'item', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9' }, formatter: '{b}: {c} ({d}%)' },
    legend: { type: 'scroll', bottom: 0, textStyle: { color: '#94a3b8', fontSize: 12 }, pageTextStyle: { color: '#94a3b8' } },
    series: [{
      type: 'pie',
      radius: ['0%', '70%'],
      center: ['50%', '42%'],
      roseType: 'area',
      itemStyle: { borderRadius: 6, borderColor: '#111827', borderWidth: 2 },
      label: { color: '#94a3b8', fontSize: 11 },
      labelLine: { lineStyle: { color: '#334155' } },
      data: entries.map(([name, value], i) => ({
        name, value, itemStyle: { color: colors[i % colors.length] }
      }))
    }]
  })
}

onMounted(render)
watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
