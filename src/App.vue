<script setup lang="ts">
import { computed, ref } from 'vue'
import AppHeader from './components/AppHeader.vue'
import EnvironmentPanel from './components/EnvironmentPanel.vue'
import HeaderEditor from './components/HeaderEditor.vue'
import KeyFactsPanel from './components/KeyFactsPanel.vue'
import LogPanel from './components/LogPanel.vue'
import WorkflowActions from './components/WorkflowActions.vue'
import { ENVIRONMENTS } from './config/environments'
import { DEFAULT_EDITABLE_HEADERS, getFixedHeaders } from './config/header-templates'
import { createInitialWorkflowContext } from './config/workflow'
import { usePersistentState } from './composables/usePersistentState'
import { getSequenceDefinitions, runWorkflowSequence, runWorkflowStep, WORKFLOW_SEQUENCE } from './services/workflow-engine'
import { formatTime } from './utils/format'
import type { EditableHeadersState, EnvironmentKey, StepKey, WorkflowLogEntry, WorkflowContext } from './types/workflow'

const STORAGE_KEYS = {
  environment: 'biz-mock.environment',
  headers: 'biz-mock.headers',
}

const environment = usePersistentState<EnvironmentKey>(STORAGE_KEYS.environment, 'dev')
const editableHeaders = usePersistentState<EditableHeadersState>(STORAGE_KEYS.headers, DEFAULT_EDITABLE_HEADERS)
const context = ref<WorkflowContext>(createInitialWorkflowContext())
const manualSelectedItemId = ref('')
const logs = ref<WorkflowLogEntry[]>([])
const isRunning = ref(false)
const runningKey = ref('')

const steps = getSequenceDefinitions()

const keyFacts = computed(() => [
  { label: '当前环境', value: ENVIRONMENTS[environment.value].label, tone: 'accent' as const },
  { label: 'flowId', value: context.value.flowId },
  { label: 'relatedId', value: context.value.relatedId },
  { label: '当前状态', value: context.value.status || '未开始', tone: 'accent' as const },
  { label: 'assignedTo', value: context.value.assignedTo },
  { label: 'selectedItemId', value: manualSelectedItemId.value || context.value.selectedItemId },
  { label: '可选项数量', value: String(context.value.availableItems.length) },
  { label: '最近步骤', value: context.value.latestStep },
])

function pushLog(entry: Omit<WorkflowLogEntry, 'id' | 'time'>) {
  logs.value = [
    {
      ...entry,
      id: crypto.randomUUID(),
      time: formatTime(),
    },
    ...logs.value,
  ]
}

function resetContext() {
  context.value = createInitialWorkflowContext()
  manualSelectedItemId.value = ''
  pushLog({
    level: 'warn',
    title: '流程上下文已重置',
    detail: { note: '日志保留，方便对比本次重置前后的行为。' },
  })
}

function clearLogs() {
  logs.value = []
}

function updateEnvironment(value: EnvironmentKey) {
  environment.value = value
}

function updateBHeaders(value: EditableHeadersState['b']) {
  editableHeaders.value = {
    ...editableHeaders.value,
    b: value,
  }
}

function updateCHeaders(value: EditableHeadersState['c']) {
  editableHeaders.value = {
    ...editableHeaders.value,
    c: value,
  }
}

function updateSelectedItem(value: string) {
  manualSelectedItemId.value = value
}

async function runSingleStep(stepKey: StepKey) {
  if (isRunning.value) {
    return
  }

  isRunning.value = true
  runningKey.value = stepKey

  try {
    context.value = await runWorkflowStep(stepKey, {
      environment: environment.value,
      editableHeaders: editableHeaders.value,
      context: context.value,
      manualSelectedItemId: manualSelectedItemId.value,
      onLog: pushLog,
    })
  }
  catch (error) {
    pushLog({
      level: 'error',
      title: `步骤执行失败：${stepKey}`,
      stepKey,
      detail: error instanceof Error ? error.message : String(error),
    })
  }
  finally {
    isRunning.value = false
    runningKey.value = ''
  }
}

async function runAllSteps() {
  if (isRunning.value) {
    return
  }

  isRunning.value = true
  runningKey.value = 'all'

  try {
    context.value = await runWorkflowSequence(WORKFLOW_SEQUENCE, {
      environment: environment.value,
      editableHeaders: editableHeaders.value,
      context: context.value,
      manualSelectedItemId: manualSelectedItemId.value,
      onLog: pushLog,
    })
  }
  catch (error) {
    pushLog({
      level: 'error',
      title: '整链路执行中断',
      detail: error instanceof Error ? error.message : String(error),
    })
  }
  finally {
    isRunning.value = false
    runningKey.value = ''
  }
}
</script>

<template>
  <div class="app-shell">
    <div class="ambient ambient--one"></div>
    <div class="ambient ambient--two"></div>

    <main class="layout">
      <AppHeader :environment-label="ENVIRONMENTS[environment].label" />

      <div class="main-grid">
        <div class="left-column">
          <EnvironmentPanel
            :environment="environment"
            @update:environment="updateEnvironment"
          />

          <div class="double-grid">
            <HeaderEditor
              title="B 端请求头"
              description="B 端固定头已内置，只需要维护 ticket 和 relatedId。修改后会自动缓存到浏览器。"
              :fields="[
                { key: 'ticket', label: 'ticket', placeholder: '请输入 B 端 ticket' },
                { key: 'relatedId', label: 'relatedId', placeholder: '请输入 B 端 relatedId' },
              ]"
              :fixed-headers="getFixedHeaders('b')"
              :model-value="editableHeaders.b"
              @update:model-value="updateBHeaders"
            />

            <HeaderEditor
              title="C 端请求头"
              description="C 端固定头已内置，只需要维护 ticket。修改后会自动缓存到浏览器。"
              :fields="[
                { key: 'ticket', label: 'ticket', placeholder: '请输入 C 端 ticket' },
              ]"
              :fixed-headers="getFixedHeaders('c')"
              :model-value="editableHeaders.c"
              @update:model-value="updateCHeaders"
            />
          </div>

          <WorkflowActions
            :steps="steps"
            :running-key="runningKey"
            :is-running="isRunning"
            :manual-selected-item-id="manualSelectedItemId"
            :available-items="context.availableItems"
            @run-step="runSingleStep"
            @run-all="runAllSteps"
            @reset-context="resetContext"
            @update:selected-item="updateSelectedItem"
          />
        </div>

        <div class="right-column">
          <KeyFactsPanel :facts="keyFacts" />
          <LogPanel
            :logs="logs"
            @clear="clearLogs"
          />
        </div>
      </div>
    </main>
  </div>
</template>
