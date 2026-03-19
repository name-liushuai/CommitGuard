#!/usr/bin/env node

/**
 * 研发效能分析引擎 CLI
 * 读取 Git 仓库日志 → 检测规约合规性 → 输出 report.json
 *
 * 用法: node analyzer/index.mjs --repo <path> [--output <path>] [--config <path>]
 */

import { execSync, execFileSync } from 'child_process'
import { readFileSync, writeFileSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ── 解析命令行参数 ──
function parseArgs() {
  const args = process.argv.slice(2)
  const opts = { repo: '.', output: 'report.json', config: resolve(__dirname, 'convention.config.json') }
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--repo' && args[i + 1]) opts.repo = args[++i]
    if (args[i] === '--output' && args[i + 1]) opts.output = args[++i]
    if (args[i] === '--config' && args[i + 1]) opts.config = args[++i]
  }
  return opts
}

// ── 加载规约配置 ──
function loadConfig(configPath) {
  try {
    return JSON.parse(readFileSync(configPath, 'utf-8'))
  } catch {
    console.error(`❌ 无法读取配置文件: ${configPath}`)
    process.exit(1)
  }
}

// ── 解析 Git Log ──
function getGitLog(repoPath, maxCommits, excludeMerge) {
  const args = ['log', '--all']
  if (excludeMerge) args.push('--no-merges')
  args.push('--format=%H|%an|%ae|%aI|%s', '-n', String(maxCommits))
  try {
    const raw = execFileSync('git', args, { cwd: repoPath, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 })
    return raw.trim().split('\n').filter(Boolean).map(line => {
      const [hash, author, email, date, ...msgParts] = line.split('|')
      return { hash: hash.slice(0, 7), author, email, date, message: msgParts.join('|') }
    })
  } catch (e) {
    console.error(`❌ 无法读取 Git 日志: ${e.message}`)
    process.exit(1)
  }
}

// ── 解析 Git Diff Stat ──
function getGitDiffStats(repoPath, maxCommits) {
  try {
    const args = ['log', '--all', '--no-merges', '--format=%H|%an|%ae|%aI', '--numstat', '-n', String(maxCommits)]
    const raw = execFileSync('git', args, { cwd: repoPath, encoding: 'utf-8', maxBuffer: 10 * 1024 * 1024 })
    const stats = {}
    let currentHash = null
    const lines = raw.split('\n')
    for (const line of lines) {
      if (line.includes('|')) {
        const parts = line.split('|')
        currentHash = parts[0].slice(0, 7)
        stats[currentHash] = { added: 0, deleted: 0, files: {} }
      } else if (currentHash && line.trim()) {
        const [added, deleted, file] = line.split('\t')
        if (file && added !== '-') {
          const a = parseInt(added) || 0
          const d = parseInt(deleted) || 0
          stats[currentHash].added += a
          stats[currentHash].deleted += d
          stats[currentHash].files[file] = (stats[currentHash].files[file] || 0) + 1
        }
      }
    }
    return stats
  } catch {
    return {}
  }
}

// ── 检测单条 Commit 合规性 ──
function checkCommit(message, config) {
  const reasons = []
  const re = new RegExp(config.commitMessage.pattern)
  if (!re.test(message)) {
    // 细化原因
    const typeMatch = message.match(/^[^a-z]*(feat|fix|docs|style|refactor|perf|test|chore|build|ci)\b/)
    if (!typeMatch || !Object.keys(config.commitMessage.types).includes(typeMatch[1])) {
      reasons.push('缺少类型前缀')
    }
    if (typeMatch && typeMatch[1] !== typeMatch[1].toLowerCase()) {
      reasons.push('类型前缀应为小写')
    }
    if (!message.includes(': ') && !message.includes('!: ')) {
      reasons.push('缺少冒号后的空格')
    }
    if (reasons.length === 0) {
      reasons.push('不符合 Conventional Commits 格式')
    }
  }
  // 检查主题长度
  const subject = message.replace(/^[^:]*:\s*/, '')
  if (subject.length > config.commitMessage.maxSubjectLength) {
    reasons.push('主题超过 72 字符')
  }
  if (subject.length <= 2) {
    reasons.push('主题过短')
  }
  // 检查无意义主题
  const meaningless = ['ok', 'test', 'aaa', '。。。', 'x', '1', 'stuff', 'commit']
  if (meaningless.includes(subject.toLowerCase().trim())) {
    reasons.push('主题无意义')
  }
  return reasons
}

// ── 计算 ISO 周号 ──
function getISOWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7))
  const week1 = new Date(d.getFullYear(), 0, 4)
  const weekNum = 1 + Math.round(((d - week1) / 86400000 - 3 + ((week1.getDay() + 6) % 7)) / 7)
  return `${d.getFullYear()}-W${String(weekNum).padStart(2, '0')}`
}

// ── 主函数 ──
function main() {
  const opts = parseArgs()
  const config = loadConfig(opts.config)
  const repoPath = resolve(opts.repo)

  console.log(`🔍 分析仓库: ${repoPath}`)
  console.log(`📋 规约配置: ${opts.config}`)

  // 1. 获取 Git 日志
  const commits = getGitLog(repoPath, config.analysis.maxCommitsToAnalyze, config.analysis.excludeMergeCommits)
  console.log(`📊 读取到 ${commits.length} 条提交`)

  // 2. 获取 diff stats
  const diffStats = getGitDiffStats(repoPath, config.analysis.maxCommitsToAnalyze)

  // 3. 检测合规性
  const violations = []
  const typeDistribution = {}
  const contributorMap = {}
  const weeklyMap = {}
  const fileChanges = {}

  for (const commit of commits) {
    // 排除特定作者
    if (config.analysis.excludeAuthors.includes(commit.author)) continue

    const reasons = checkCommit(commit.message, config)
    const isCompliant = reasons.length === 0

    if (!isCompliant) {
      violations.push({
        hash: commit.hash,
        author: commit.author,
        date: commit.date,
        message: commit.message,
        reasons,
      })
    }

    // 类型分布
    const typeMatch = commit.message.match(/^.{0,2}(feat|fix|docs|style|refactor|perf|test|chore|build|ci)\b/)
    if (typeMatch && Object.keys(config.commitMessage.types).includes(typeMatch[1])) {
      typeDistribution[typeMatch[1]] = (typeDistribution[typeMatch[1]] || 0) + 1
    }

    // 贡献者统计
    if (!contributorMap[commit.author]) {
      contributorMap[commit.author] = {
        name: commit.author,
        email: commit.email,
        commits: 0,
        compliantCommits: 0,
        linesAdded: 0,
        linesDeleted: 0,
        typeBreakdown: {},
        hourDistribution: new Array(24).fill(0),
      }
    }
    const c = contributorMap[commit.author]
    c.commits++
    if (isCompliant) c.compliantCommits++

    if (typeMatch && Object.keys(config.commitMessage.types).includes(typeMatch[1])) {
      c.typeBreakdown[typeMatch[1]] = (c.typeBreakdown[typeMatch[1]] || 0) + 1
    }

    const hour = new Date(commit.date).getHours()
    c.hourDistribution[hour]++

    // diff 统计
    const ds = diffStats[commit.hash]
    if (ds) {
      c.linesAdded += ds.added
      c.linesDeleted += ds.deleted
      for (const [file, count] of Object.entries(ds.files)) {
        fileChanges[file] = (fileChanges[file] || 0) + count
      }
    }

    // 周统计
    const week = getISOWeek(commit.date)
    if (!weeklyMap[week]) weeklyMap[week] = { week, total: 0, compliant: 0, commits: 0, linesAdded: 0, linesDeleted: 0, contributorsSet: new Set() }
    weeklyMap[week].total++
    weeklyMap[week].commits++
    if (isCompliant) weeklyMap[week].compliant++
    weeklyMap[week].contributorsSet.add(commit.author)
    if (ds) {
      weeklyMap[week].linesAdded += ds.added
      weeklyMap[week].linesDeleted += ds.deleted
    }
  }

  // 4. 组装报告
  const sortedWeeks = Object.values(weeklyMap).sort((a, b) => a.week.localeCompare(b.week))
  const contributors = Object.values(contributorMap).map(c => ({
    ...c,
    complianceRate: c.commits > 0 ? c.compliantCommits / c.commits : 0,
  }))

  const totalCompliant = commits.length - violations.length
  const dateRange = {
    from: commits.length ? commits[commits.length - 1].date.split('T')[0] : '',
    to: commits.length ? commits[0].date.split('T')[0] : '',
  }

  const report = {
    meta: {
      generatedAt: new Date().toISOString(),
      repoPath,
      analyzedCommits: commits.length,
      dateRange,
    },
    convention: {
      commitCompliance: {
        total: commits.length,
        compliant: totalCompliant,
        rate: commits.length > 0 ? totalCompliant / commits.length : 0,
        violations,
      },
      typeDistribution,
      weeklyTrend: sortedWeeks.map(w => ({
        week: w.week,
        total: w.total,
        compliant: w.compliant,
        rate: w.total > 0 ? w.compliant / w.total : 0,
      })),
    },
    contributors,
    trends: {
      weekly: sortedWeeks.map(w => ({
        week: w.week,
        commits: w.commits,
        linesAdded: w.linesAdded,
        linesDeleted: w.linesDeleted,
        contributors: w.contributorsSet.size,
      })),
      hotFiles: Object.entries(fileChanges)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([path, changes]) => ({ path, changes })),
    },
  }

  // 5. 写入文件
  const outputPath = resolve(opts.output)
  writeFileSync(outputPath, JSON.stringify(report, null, 2), 'utf-8')
  console.log(`✅ 报告已生成: ${outputPath}`)
  console.log(`   合规率: ${(report.convention.commitCompliance.rate * 100).toFixed(1)}%`)
  console.log(`   违规数: ${violations.length}`)
  console.log(`   贡献者: ${contributors.length}`)
}

main()
