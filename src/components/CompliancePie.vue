<template>
  <div ref="chartRef" :style="{ width: '100%', height: height + 'px' }"></div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, onUnmounted } from 'vue'
import * as echarts from 'echarts'

const props = defineProps<{
  compliant: number
  total: number
  height?: number
}>()

const chartRef = ref<HTMLElement>()
let chart: echarts.ECharts | null = null

function render() {
  if (!chartRef.value) return
  if (!chart) chart = echarts.init(chartRef.value)
  const violated = props.total - props.compliant
  chart.setOption({
    tooltip: { trigger: 'item', backgroundColor: '#1e293b', borderColor: '#334155', textStyle: { color: '#f1f5f9' } },
    legend: { bottom: 0, textStyle: { color: '#94a3b8', fontSize: 12 } },
    series: [{
      type: 'pie',
      radius: ['55%', '78%'],
      center: ['50%', '45%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: '#111827', borderWidth: 3 },
      label: {
        show: true, position: 'center',
        formatter: () => `{rate|${(props.compliant / props.total * 100).toFixed(1)}%}\n{label|合规率}`,
        rich: {
          rate: { fontSize: 28, fontWeight: 'bold', color: '#10b981', lineHeight: 36 },
          label: { fontSize: 12, color: '#94a3b8', lineHeight: 20 },
        }
      },
      data: [
        { value: props.compliant, name: '合规', itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [{ offset: 0, color: '#10b981' }, { offset: 1, color: '#06b6d4' }]) } },
        { value: violated, name: '违规', itemStyle: { color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [{ offset: 0, color: '#ef4444' }, { offset: 1, color: '#f59e0b' }]) } },
      ]
    }]
  })
}

onMounted(render)
watch(() => [props.compliant, props.total], render)
onUnmounted(() => { chart?.dispose(); chart = null })
</script>
