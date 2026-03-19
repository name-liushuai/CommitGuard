import { ref } from 'vue'
import type { Report } from '@/types/report'

const report = ref<Report | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
const repoPath = ref('')

/**
 * 调用后端 API 分析指定仓库
 */
async function analyzeRepo(path: string) {
  if (!path.trim()) {
    error.value = '请输入仓库路径'
    return
  }
  loading.value = true
  error.value = null
  report.value = null
  try {
    const res = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ repoPath: path }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`)
    report.value = data
    repoPath.value = path
  } catch (e: any) {
    error.value = e.message ?? '分析失败'
  } finally {
    loading.value = false
  }
}

/**
 * 兼容：尝试从静态文件加载报告（无后端时的降级方案）
 */
async function loadStaticReport() {
  loading.value = true
  error.value = null
  try {
    const res = await fetch('/sample-report.json')
    if (!res.ok) return // 静态文件不存在则跳过
    report.value = await res.json()
  } catch {
    // 静态文件不可用，不报错，等用户手动输入路径
  } finally {
    loading.value = false
  }
}

export function useReport() {
  return { report, loading, error, repoPath, analyzeRepo, loadStaticReport }
}
