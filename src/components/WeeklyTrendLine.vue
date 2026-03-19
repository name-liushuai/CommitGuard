<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  data: { week: string; [key: string]: any }[]
  valueKey: string
  label?: string
  color?: string
  showArea?: boolean
  secondKey?: string
  secondLabel?: string
  secondColor?: string
  height?: number
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

function hex2rgba(hex: string, alpha: number) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

function render() {
  if (!chartRef.value || !props.data?.length) return
  if (!chart) chart = echarts.init(chartRef.value)
  const weeks = props.data.map(d => d.week.replace(/^\d{4}-/, ''))
  const c1 = props.color ?? '#3b82f6'
  const series: any[] = [{
    name: props.label ?? props.valueKey,
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 6,
    data: props.data.map(d => d[props.valueKey]),
    lineStyle: { color: c1, width: 2 },
    itemStyle: { color: c1 },
    areaStyle: props.showArea !== false ? { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: hex2rgba(c1, 0.25) }, { offset: 1, color: 'transparent' }]) } : undefined,
  }]
  if (props.secondKey) {
    const c2 = props.secondColor ?? '#ef4444'
    series.push({
      name: props.secondLabel ?? props.secondKey,
      type: 'line',
      smooth: true,
      symbol: 'circle',
      symbolSize: 6,
      data: props.data.map(d => d[props.secondKey!]),
      lineStyle: { color: c2, width: 2 },
      itemStyle: { color: c2 },
      areaStyle: props.showArea !== false ? { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: hex2rgba(c2, 0.25) }, { offset: 1, color: 'transparent' }]) } : undefined,
    })
  }
  chart.setOption({
    tooltip: { trigger: 'axis', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9' } },
    legend: { show: !!props.secondKey, bottom: 0, textStyle: { color: '#94a3b8' } },
    grid: { top: 20, right: 20, bottom: props.secondKey ? 40 : 20, left: 50 },
    xAxis: { type: 'category', data: weeks, axisLabel: { color: '#64748b', fontSize: 11 }, axisLine: { lineStyle: { color: '#1e293b' } }, axisTick: { show: false } },
    yAxis: { type: 'value', splitLine: { lineStyle: { color: '#1e293b' } }, axisLabel: { color: '#64748b', fontSize: 11 } },
    series
  })
}

onMounted(render)
watch(() => props.data, render, { deep: true })
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
