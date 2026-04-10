<script setup lang="ts">
import type { StepKey, WorkflowItem, WorkflowStepDefinition } from '../types/workflow'

defineProps<{
  steps: WorkflowStepDefinition[]
  runningKey: string
  isRunning: boolean
  manualSelectedItemId: string
  availableItems: WorkflowItem[]
}>()

const emit = defineEmits<{
  'run-step': [stepKey: StepKey]
  'run-all': []
  'reset-context': []
  'update:selected-item': [value: string]
}>()
</script>

<template>
  <section class="card panel-stack">
    <div class="section-head">
      <div>
        <p class="section-title">流程执行</p>
        <p class="section-subtitle">每一步都已绑定所属端。整链路执行时会按顺序串起来。</p>
      </div>
      <div class="action-row">
        <button
          class="primary-button"
          :disabled="isRunning"
          @click="emit('run-all')"
        >
          {{ runningKey === 'all' ? '执行中...' : '运行整链路' }}
        </button>
        <button
          class="ghost-button"
          :disabled="isRunning"
          @click="emit('reset-context')"
        >
          重置上下文
        </button>
      </div>
    </div>

    <label class="field">
      <span>手动指定选择项 ID</span>
      <input
        :value="manualSelectedItemId"
        placeholder="如果 select 步骤依赖 itemId，可在这里手动填"
        @input="emit('update:selected-item', ($event.target as HTMLInputElement).value)"
      />
    </label>

    <div
      v-if="availableItems.length"
      class="item-picker"
    >
      <p class="mini-label">查询返回的可选项</p>
      <div class="tag-list">
        <button
          v-for="item in availableItems"
          :key="item.id"
          class="tag-button"
          @click="emit('update:selected-item', item.id)"
        >
          {{ item.label }} · {{ item.id }}
        </button>
      </div>
    </div>

    <div class="step-grid">
      <article
        v-for="step in steps"
        :key="step.key"
        class="step-card"
      >
        <div class="step-card__top">
          <span class="step-index">{{ step.key }}</span>
          <span class="client-badge" :class="`is-${step.client}`">{{ step.client.toUpperCase() }}</span>
        </div>

        <div class="step-card__body">
          <h3>{{ step.label }}</h3>
          <p>{{ step.description }}</p>
        </div>

        <button
          class="step-button"
          :disabled="isRunning"
          @click="emit('run-step', step.key)"
        >
          {{ runningKey === step.key ? '执行中...' : `执行${step.label}` }}
        </button>
      </article>
    </div>
  </section>
</template>

