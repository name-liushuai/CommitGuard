<template>
  <div class="score-card card fade-up" :style="{ '--card-accent': accentColor }">
    <div class="score-card-header">
      <span class="score-icon">{{ icon }}</span>
      <span class="score-label">{{ label }}</span>
    </div>
    <div class="score-value big-number" :class="colorClass">{{ displayValue }}</div>
    <div class="score-sub" v-if="sub">{{ sub }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  icon: string
  label: string
  value: number | string
  sub?: string
  color?: 'blue' | 'green' | 'amber' | 'purple'
  format?: 'percent' | 'number' | 'text'
}>()

const accentColor = computed(() => {
  const map: Record<string, string> = {
    blue: 'var(--accent-blue)',
    green: 'var(--accent-green)',
    amber: 'var(--accent-amber)',
    purple: 'var(--accent-purple)',
  }
  return map[props.color ?? 'blue'] ?? map.blue
})

const colorClass = computed(() => props.color === 'green' ? 'green' : props.color === 'amber' ? 'amber' : '')

const displayValue = computed(() => {
  if (props.format === 'percent' && typeof props.value === 'number') {
    return (props.value * 100).toFixed(1) + '%'
  }
  return String(props.value)
})
</script>

<style scoped>
.score-card {
  min-height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  border-left: 3px solid var(--card-accent, var(--accent-blue));
}
.score-card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.score-icon { font-size: 18px; }
.score-label {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.score-value {
  font-size: 32px;
  margin-bottom: 4px;
}
.score-sub {
  font-size: 12px;
  color: var(--text-muted);
}
</style>
