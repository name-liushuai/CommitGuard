# 数据模型

## report.json 结构

```typescript
interface Report {
  meta: {
    generatedAt: string        // ISO 时间戳
    repoPath: string           // 仓库路径
    analyzedCommits: number    // 分析提交总数
    dateRange: { from: string; to: string }
  }
  convention: {
    commitCompliance: {
      total: number            // 总提交数
      compliant: number        // 合规数
      rate: number             // 合规率 (0-1)
      violations: Violation[]  // 违规列表
    }
    typeDistribution: Record<string, number>  // {feat: 89, fix: 67, ...}
    weeklyTrend: WeeklyCompliance[]           // 每周合规趋势
  }
  contributors: Contributor[]  // 贡献者列表
  trends: {
    weekly: WeeklyTrend[]      // 每周代码变更趋势
    hotFiles: HotFile[]        // 热点文件 Top 10
  }
}
```

## convention.config.json 结构

```json
{
  "commitMessage": {
    "pattern": "正则表达式",
    "types": { "feat": "新功能", ... },
    "maxSubjectLength": 72,
    "requireScope": false
  },
  "branchNaming": {
    "pattern": "正则表达式",
    "prefixes": { "feature": "功能开发", ... }
  },
  "analysis": {
    "maxCommitsToAnalyze": 500,
    "excludeAuthors": [],
    "excludeMergeCommits": true
  }
}
```
