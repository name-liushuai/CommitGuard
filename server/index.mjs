#!/usr/bin/env node

/**
 * CommitLens Express 后端服务
 * 提供 REST API 使前端能实时触发 Git 仓库分析
 */

import express from 'express'
import cors from 'cors'
import { existsSync } from 'fs'
import { resolve } from 'path'
import { analyzeRepo, loadConfig, DEFAULT_CONFIG_PATH } from './analyzer.mjs'

const app = express()
const PORT = process.env.PORT || 3721

app.use(cors())
app.use(express.json())

/**
 * POST /api/analyze
 * 接收仓库路径，执行分析并返回报告
 *
 * Body: { "repoPath": "D:/projects/my-repo" }
 */
app.post('/api/analyze', (req, res) => {
  const { repoPath } = req.body

  if (!repoPath) {
    return res.status(400).json({ error: '请提供仓库路径 (repoPath)' })
  }

  const resolvedPath = resolve(repoPath)

  // 检查路径是否存在
  if (!existsSync(resolvedPath)) {
    return res.status(400).json({ error: `路径不存在: ${resolvedPath}` })
  }

  // 检查是否为 Git 仓库
  if (!existsSync(resolve(resolvedPath, '.git'))) {
    return res.status(400).json({ error: `该路径不是 Git 仓库: ${resolvedPath}` })
  }

  try {
    const config = loadConfig()
    const report = analyzeRepo(resolvedPath, config)
    res.json(report)
  } catch (err) {
    console.error('分析失败:', err)
    res.status(500).json({ error: `分析失败: ${err.message}` })
  }
})

/**
 * GET /api/convention
 * 返回当前规约配置
 */
app.get('/api/convention', (_req, res) => {
  try {
    const config = loadConfig()
    res.json(config)
  } catch (err) {
    res.status(500).json({ error: `读取配置失败: ${err.message}` })
  }
})

app.listen(PORT, () => {
  console.log(`🚀 CommitLens API 服务已启动: http://localhost:${PORT}`)
  console.log(`📋 规约配置: ${DEFAULT_CONFIG_PATH}`)
  console.log('')
  console.log('可用接口:')
  console.log(`  POST /api/analyze       — 分析 Git 仓库`)
  console.log(`  GET  /api/convention    — 获取规约配置`)
})
