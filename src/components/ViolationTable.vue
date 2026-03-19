<template>
  <div class="violation-table">
    <div class="table-toolbar">
      <el-input
        v-model="search"
        placeholder="搜索作者、消息或原因…"
        prefix-icon="Search"
        clearable
        style="width: 300px"
      />
      <el-select v-model="authorFilter" placeholder="筛选作者" clearable style="width: 160px">
        <el-option v-for="a in authors" :key="a" :label="a" :value="a" />
      </el-select>
    </div>
    <el-table
      :data="filtered"
      stripe
      style="width: 100%"
      :default-sort="{ prop: 'date', order: 'descending' }"
      max-height="480"
    >
      <el-table-column prop="hash" label="Hash" width="100">
        <template #default="{ row }">
          <code class="hash-code">{{ row.hash }}</code>
        </template>
      </el-table-column>
      <el-table-column prop="author" label="作者" width="100" sortable />
      <el-table-column prop="date" label="时间" width="170" sortable>
        <template #default="{ row }">
          {{ formatDate(row.date) }}
        </template>
      </el-table-column>
      <el-table-column prop="message" label="提交消息" min-width="200" show-overflow-tooltip />
      <el-table-column label="违规原因" min-width="220">
        <template #default="{ row }">
          <el-tag
            v-for="(r, i) in row.reasons"
            :key="i"
            type="danger"
            size="small"
            style="margin: 2px 4px 2px 0"
          >{{ r }}</el-tag>
        </template>
      </el-table-column>
    </el-table>
    <div class="table-footer" v-if="filtered.length !== violations.length">
      显示 {{ filtered.length }} / {{ violations.length }} 条
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import type { Violation } from '@/types/report'

const props = defineProps<{
  violations: Violation[]
}>()

const search = ref('')
const authorFilter = ref('')

const authors = computed(() => [...new Set(props.violations.map(v => v.author))].sort())

const filtered = computed(() => {
  let list = props.violations
  if (authorFilter.value) list = list.filter(v => v.author === authorFilter.value)
  if (search.value) {
    const q = search.value.toLowerCase()
    list = list.filter(v =>
      v.author.toLowerCase().includes(q) ||
      v.message.toLowerCase().includes(q) ||
      v.reasons.some(r => r.toLowerCase().includes(q))
    )
  }
  return list
})

function formatDate(d: string) {
  return new Date(d).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
}
</script>

<style scoped>
.table-toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
.hash-code {
  font-family: 'Courier New', monospace;
  font-size: 12px;
  color: var(--accent-cyan);
  background: rgba(6, 182, 212, 0.1);
  padding: 2px 6px;
  border-radius: 4px;
}
.table-footer {
  margin-top: 12px;
  font-size: 12px;
  color: var(--text-muted);
  text-align: right;
}
</style>
