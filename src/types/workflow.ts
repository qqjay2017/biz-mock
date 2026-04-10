export type EnvironmentKey = 'dev' | 'test'
export type ClientKey = 'b' | 'c'
export type StepKey = 'create' | 'assign' | 'query' | 'select'
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
export type LogLevel = 'info' | 'success' | 'warn' | 'error'

export interface EditableHeadersState {
  b: {
    ticket: string
    relatedId: string
  }
  c: {
    ticket: string
  }
}

export interface WorkflowItem {
  id: string
  label: string
  raw: unknown
}

export interface WorkflowContext {
  flowId: string
  relatedId: string
  status: string
  assignedTo: string
  selectedItemId: string
  availableItems: WorkflowItem[]
  latestStep: string
  latestResponse: unknown
}

export interface WorkflowLogEntry {
  id: string
  time: string
  level: LogLevel
  title: string
  stepKey?: StepKey
  client?: ClientKey
  detail?: unknown
}

export interface EnvironmentDefinition {
  key: EnvironmentKey
  label: string
  domains: Record<ClientKey, string>
}

export interface WorkflowRuntime {
  environment: EnvironmentKey
  editableHeaders: EditableHeadersState
  context: WorkflowContext
  manualSelectedItemId: string
}

export interface WorkflowRequestConfig {
  method: HttpMethod
  path: string
  query?: Record<string, unknown>
  body?: unknown
  headers?: Record<string, string>
}

export interface StepReadiness {
  ok: boolean
  reason?: string
}

export interface HttpResponse<T = unknown> {
  ok: boolean
  status: number
  url: string
  headers: Record<string, string>
  data: T
}

export interface WorkflowStepDefinition {
  key: StepKey
  label: string
  client: ClientKey
  description: string
  createRequest: (runtime: WorkflowRuntime) => WorkflowRequestConfig
  processResponse?: (
    response: HttpResponse,
    runtime: WorkflowRuntime,
  ) => Partial<WorkflowContext> | void
  canRun?: (runtime: WorkflowRuntime) => StepReadiness
}

