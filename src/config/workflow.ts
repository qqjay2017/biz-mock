import type { HttpResponse, StepKey, WorkflowContext, WorkflowItem, WorkflowRuntime, WorkflowStepDefinition } from '../types/workflow'

function getByPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((currentValue, currentKey) => {
    if (currentValue && typeof currentValue === 'object' && currentKey in currentValue) {
      return (currentValue as Record<string, unknown>)[currentKey]
    }

    return undefined
  }, source)
}

function pickFirstString(source: unknown, paths: string[]): string {
  for (const path of paths) {
    const value = getByPath(source, path)
    if (value === undefined || value === null) {
      continue
    }

    const normalized = String(value).trim()
    if (normalized) {
      return normalized
    }
  }

  return ''
}

function normalizeItems(source: unknown): WorkflowItem[] {
  if (!Array.isArray(source)) {
    return []
  }

  return source
    .map((entry, index) => {
      if (!entry || typeof entry !== 'object') {
        return {
          id: `item-${index + 1}`,
          label: String(entry),
          raw: entry,
        }
      }

      const record = entry as Record<string, unknown>
      const id = String(record.id ?? record.itemId ?? record.code ?? `item-${index + 1}`)
      const label = String(record.name ?? record.label ?? record.title ?? id)

      return { id, label, raw: entry }
    })
    .filter((item) => item.id)
}

function resolveSelectableItemId(runtime: WorkflowRuntime): string {
  return runtime.manualSelectedItemId
    || runtime.context.selectedItemId
    || runtime.context.availableItems[0]?.id
    || ''
}

function patchBaseFields(
  response: HttpResponse,
  runtime: WorkflowRuntime,
  fallbackStatus: string,
): Partial<WorkflowContext> {
  const flowId = pickFirstString(response.data, ['data.flowId', 'data.id', 'flowId', 'id'])
  const relatedId = pickFirstString(response.data, ['data.relatedId', 'relatedId'])
  const status = pickFirstString(response.data, ['data.status', 'status']) || fallbackStatus
  const assignedTo = pickFirstString(response.data, ['data.assignedTo', 'data.assignee', 'assignedTo', 'assignee'])

  return {
    flowId: flowId || runtime.context.flowId,
    relatedId: relatedId || runtime.context.relatedId || runtime.editableHeaders.b.relatedId,
    status,
    assignedTo: assignedTo || runtime.context.assignedTo,
    latestResponse: response.data,
  }
}

export function createInitialWorkflowContext(): WorkflowContext {
  return {
    flowId: '',
    relatedId: '',
    status: '',
    assignedTo: '',
    selectedItemId: '',
    availableItems: [],
    latestStep: '',
    latestResponse: null,
  }
}

export const WORKFLOW_SEQUENCE: StepKey[] = ['create', 'assign', 'query', 'select']

// 这里只放“链路定义”本身。
// 后续你需要接入真实接口时，优先修改每个步骤的 path / method / body / processResponse。
export const WORKFLOW_STEPS: Record<StepKey, WorkflowStepDefinition> = {
  create: {
    key: 'create',
    label: '新建',
    client: 'b',
    description: 'B 端发起单据创建，返回 flowId / relatedId / status。',
    createRequest: (runtime) => ({
      method: 'POST',
      path: '/api/b/orders/create',
      body: {
        relatedId: runtime.editableHeaders.b.relatedId || undefined,
        source: 'biz-mock-web',
      },
    }),
    processResponse: (response, runtime) => ({
      ...patchBaseFields(response, runtime, 'CREATED'),
      latestStep: 'create',
    }),
  },
  assign: {
    key: 'assign',
    label: '操作指派',
    client: 'b',
    description: 'B 端继续处理单据并执行指派。',
    canRun: (runtime) => ({
      ok: Boolean(runtime.context.flowId),
      reason: '请先执行新建步骤，拿到 flowId 后再指派。',
    }),
    createRequest: (runtime) => ({
      method: 'POST',
      path: `/api/b/orders/${runtime.context.flowId}/assign`,
      body: {
        flowId: runtime.context.flowId,
        relatedId: runtime.context.relatedId || runtime.editableHeaders.b.relatedId || undefined,
        assignee: 'demo-owner',
      },
    }),
    processResponse: (response, runtime) => ({
      ...patchBaseFields(response, runtime, 'ASSIGNED'),
      latestStep: 'assign',
    }),
  },
  query: {
    key: 'query',
    label: '查询确认',
    client: 'c',
    description: 'C 端查询当前状态，并提取可选项列表。',
    canRun: (runtime) => ({
      ok: Boolean(runtime.context.flowId),
      reason: '请先完成前置流程，确保 flowId 已生成。',
    }),
    createRequest: (runtime) => ({
      method: 'GET',
      path: `/api/c/orders/${runtime.context.flowId}/status`,
      query: {
        flowId: runtime.context.flowId,
      },
    }),
    processResponse: (response, runtime) => {
      const items = normalizeItems(
        getByPath(response.data, 'data.items')
        ?? getByPath(response.data, 'items')
        ?? getByPath(response.data, 'data.list'),
      )

      return {
        ...patchBaseFields(response, runtime, 'CONFIRMED'),
        selectedItemId: runtime.context.selectedItemId || items[0]?.id || '',
        availableItems: items,
        latestStep: 'query',
      }
    },
  },
  select: {
    key: 'select',
    label: '选择某项',
    client: 'c',
    description: 'C 端根据前面查询结果或手动输入项完成选择。',
    canRun: (runtime) => {
      const selectedItemId = resolveSelectableItemId(runtime)

      return {
        ok: Boolean(runtime.context.flowId && selectedItemId),
        reason: '请先执行查询拿到可选项，或手动填写要选择的 itemId。',
      }
    },
    createRequest: (runtime) => ({
      method: 'POST',
      path: `/api/c/orders/${runtime.context.flowId}/select`,
      body: {
        flowId: runtime.context.flowId,
        itemId: resolveSelectableItemId(runtime),
      },
    }),
    processResponse: (response, runtime) => ({
      ...patchBaseFields(response, runtime, 'ITEM_SELECTED'),
      selectedItemId:
        pickFirstString(response.data, ['data.selectedItemId', 'selectedItemId'])
        || resolveSelectableItemId(runtime),
      latestStep: 'select',
    }),
  },
}

