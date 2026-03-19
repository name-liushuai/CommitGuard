<template>
  <div class="trend-view" v-if="report">
    <div class="page-header">
      <h2>📈 代码变更趋势</h2>
      <p>代码增删、提交频率与热点文件分析</p>
    </div>

    <!-- 代码增删趋势 -->
    <div class="card fade-up">
      <div class="card-title">代码增删趋势（按周）</div>
      <WeeklyTrendLine
        :data="report.trends.weekly"
        valueKey="linesAdded"
        label="新增行"
        color="#10b981"
        secondKey="linesDeleted"
        secondLabel="删除行"
        secondColor="#ef4444"
        :height="300"
      />
    </div>

    <div class="grid-2" style="margin-top: 24px">
      <!-- 提交频率 -->
      <div class="card fade-up">
        <div class="card-title">提交频率（按周）</div>
        <WeeklyTrendLine
          :data="report.trends.weekly"
          valueKey="commits"
          label="提交数"
          color="#3b82f6"
          :height="260"
        />
      </div>

      <!-- 活跃贡献者数 -->
      <div class="card fade-up">
        <div class="card-title">活跃贡献者数（按周）</div>
        <WeeklyTrendLine
          :data="report.trends.weekly"
          valueKey="contributors"
          label="贡献者数"
          color="#8b5cf6"
          :height="260"
        />
      </div>
    </div>

    <!-- 热点文件 -->
    <div class="card fade-up" style="margin-top: 24px">
      <div class="card-title">热点文件排行（Top 10）</div>
      <HotFilesRank :data="report.trends.hotFiles" :height="380" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useReport } from '@/composables/useReport'
import WeeklyTrendLine from '@/components/WeeklyTrendLine.vue'
import HotFilesRank from '@/components/HotFilesRank.vue'

const { report } = useReport()
</script>
