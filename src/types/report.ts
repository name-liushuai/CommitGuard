/** report.json 的完整 TypeScript 类型定义 */

export interface ReportMeta {
  generatedAt: string
  repoPath: string
  analyzedCommits: number
  dateRange: {
    from: string
    to: string
  }
}

export interface Violation {
  hash: string
  author: string
  date: string
  message: string
  reasons: string[]
}

export interface CommitCompliance {
  total: number
  compliant: number
  rate: number
  violations: Violation[]
}

export interface WeeklyCompliance {
  week: string
  total: number
  compliant: number
  rate: number
}

export interface Convention {
  commitCompliance: CommitCompliance
  typeDistribution: Record<string, number>
  weeklyTrend: WeeklyCompliance[]
}

export interface HourDistribution extends Array<number> {
  length: 24
}

export interface Contributor {
  name: string
  email: string
  commits: number
  compliantCommits: number
  complianceRate: number
  linesAdded: number
  linesDeleted: number
  typeBreakdown: Record<string, number>
  hourDistribution: number[]
}

export interface WeeklyTrend {
  week: string
  commits: number
  linesAdded: number
  linesDeleted: number
  contributors: number
}

export interface HotFile {
  path: string
  changes: number
}

export interface Trends {
  weekly: WeeklyTrend[]
  hotFiles: HotFile[]
}

export interface Report {
  meta: ReportMeta
  convention: Convention
  contributors: Contributor[]
  trends: Trends
}
