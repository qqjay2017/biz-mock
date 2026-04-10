import { getBaseUrl } from '../config/environments'
import { buildRuntimeHeaders } from '../config/header-templates'
import { WORKFLOW_SEQUENCE, WORKFLOW_STEPS } from '../config/workflow'
import { HttpRequestError, requestJson } from './http'
import type { StepKey, WorkflowContext, WorkflowLogEntry, WorkflowRuntime } from '../types/workflow'

type LogInput = Omit<WorkflowLogEntry, 'id' | 'time'>

export interface RunnerOptions extends WorkflowRuntime {
  onLog: (entry: LogInput) => void
}

export function getSequenceDefinitions() {
  return WORKFLOW_SEQUENCE.map((key) => WORKFLOW_STEPS[key])
}

export async function runWorkflowStep(
  stepKey: StepKey,
  options: RunnerOptions,
): Promise<WorkflowContext> {
  const step = WORKFLOW_STEPS[stepKey]
  const readiness = step.canRun?.(options)

  if (readiness && !readiness.ok) {
    throw new Error(readiness.reason || `${step.label} 的前置条件未满足。`)
  }

  const requestConfig = step.createRequest(options)
  const baseUrl = getBaseUrl(options.environment, step.client)
  const headers = {
    ...buildRuntimeHeaders(step.client, options.editableHeaders),
    ...requestConfig.headers,
  }

  options.onLog({
    level: 'info',
    title: `${step.label} 发起请求`,
    stepKey,
    client: step.client,
    detail: {
      baseUrl,
      method: requestConfig.method,
      path: requestConfig.path,
      query: requestConfig.query,
      body: requestConfig.body,
      headers,
    },
  })

  try {
    const response = await requestJson(baseUrl, {
      ...requestConfig,
      headers,
    })

    options.onLog({
      level: 'success',
      title: `${step.label} 响应成功`,
      stepKey,
      client: step.client,
      detail: {
        status: response.status,
        data: response.data,
      },
    })

    const patch = step.processResponse?.(response, options) ?? {}
    const nextContext: WorkflowContext = {
      ...options.context,
      ...patch,
      latestStep: patch.latestStep || step.key,
      latestResponse: patch.latestResponse ?? response.data,
    }

    options.onLog({
      level: 'info',
      title: `${step.label} 上下文已更新`,
      stepKey,
      client: step.client,
      detail: patch,
    })

    return nextContext
  }
  catch (error) {
    if (error instanceof HttpRequestError) {
      options.onLog({
        level: 'error',
        title: `${step.label} 请求失败`,
        stepKey,
        client: step.client,
        detail: {
          status: error.response.status,
          data: error.response.data,
          url: error.response.url,
        },
      })
    }

    throw error
  }
}

export async function runWorkflowSequence(
  stepKeys: StepKey[],
  options: RunnerOptions,
): Promise<WorkflowContext> {
  let currentContext = options.context

  for (const stepKey of stepKeys) {
    currentContext = await runWorkflowStep(stepKey, {
      ...options,
      context: currentContext,
    })
  }

  return currentContext
}

export { WORKFLOW_SEQUENCE }

