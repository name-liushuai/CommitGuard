import { ref, onMounted } from 'vue'
import type { Report } from '@/types/report'

const report = ref<Report | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)

let loaded = false

async function loadReport() {
  if (loaded) return
  loading.value = true
  error.value = null
  try {
    const res = await fetch('/sample-report.json')
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    report.value = await res.json()
    loaded = true
  } catch (e: any) {
    error.value = e.message ?? '加载报告失败'
  } finally {
    loading.value = false
  }
}

export function useReport() {
  onMounted(loadReport)
  return { report, loading, error }
}
