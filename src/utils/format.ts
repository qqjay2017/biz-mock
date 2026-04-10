import type { ClientKey, LogLevel } from '../types/workflow'

export function formatTime(date = new Date()): string {
  return new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
}

export function toPrettyJson(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }

  try {
    return JSON.stringify(value, null, 2)
  }
  catch {
    return String(value)
  }
}

export function levelLabel(level: LogLevel): string {
  return {
    info: '信息',
    success: '成功',
    warn: '警告',
    error: '错误',
  }[level]
}

export function clientLabel(client?: ClientKey): string {
  return client === 'b' ? 'B 端' : client === 'c' ? 'C 端' : '-'
}

