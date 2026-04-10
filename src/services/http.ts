import type { HttpResponse, WorkflowRequestConfig } from '../types/workflow'

export class HttpRequestError extends Error {
  response: HttpResponse

  constructor(message: string, response: HttpResponse) {
    super(message)
    this.name = 'HttpRequestError'
    this.response = response
  }
}

function buildUrl(baseUrl: string, path: string, query?: Record<string, unknown>): string {
  const url = new URL(path, baseUrl)

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '') {
        return
      }

      url.searchParams.set(key, String(value))
    })
  }

  return url.toString()
}

function parseResponseBody(rawText: string): unknown {
  if (!rawText.trim()) {
    return null
  }

  try {
    return JSON.parse(rawText)
  }
  catch {
    return rawText
  }
}

export async function requestJson(
  baseUrl: string,
  config: WorkflowRequestConfig,
): Promise<HttpResponse> {
  const url = buildUrl(baseUrl, config.path, config.query)
  const headers = new Headers(config.headers)
  const init: RequestInit = {
    method: config.method,
    headers,
  }

  if (config.body !== undefined && config.method !== 'GET') {
    if (!headers.has('content-type')) {
      headers.set('content-type', 'application/json')
    }

    init.body = JSON.stringify(config.body)
  }

  const response = await fetch(url, init)
  const responseText = await response.text()
  const data = parseResponseBody(responseText)
  const normalizedResponse: HttpResponse = {
    ok: response.ok,
    status: response.status,
    url,
    headers: Object.fromEntries(response.headers.entries()),
    data,
  }

  if (!response.ok) {
    throw new HttpRequestError(`请求失败，状态码 ${response.status}`, normalizedResponse)
  }

  return normalizedResponse
}

