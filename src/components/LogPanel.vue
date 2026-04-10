<script setup lang="ts">
import { clientLabel, levelLabel, toPrettyJson } from '../utils/format'
import type { WorkflowLogEntry } from '../types/workflow'

defineProps<{
  logs: WorkflowLogEntry[]
}>()

const emit = defineEmits<{
  clear: []
}>()
</script>

<template>
  <section class="card panel-stack log-panel">
    <div class="section-head">
      <div>
        <p class="section-title">实时日志</p>
        <p class="section-subtitle">刷新页面会清空日志，便于聚焦当前一次流程。</p>
      </div>
      <button
        class="ghost-button"
        @click="emit('clear')"
      >
        清空日志
      </button>
    </div>

    <div
      v-if="logs.length"
      class="log-list"
    >
      <article
        v-for="log in logs"
        :key="log.id"
        class="log-entry"
        :class="`is-${log.level}`"
      >
        <div class="log-entry__meta">
          <span class="pill">{{ levelLabel(log.level) }}</span>
          <span class="log-step">{{ log.stepKey || '-' }}</span>
          <span class="log-client">{{ clientLabel(log.client) }}</span>
          <span class="log-time">{{ log.time }}</span>
        </div>

        <h4>{{ log.title }}</h4>

        <pre v-if="log.detail">{{ toPrettyJson(log.detail) }}</pre>
      </article>
    </div>

    <div
      v-else
      class="empty-state"
    >
      当前还没有日志，执行任一步骤后会实时输出请求和响应。
    </div>
  </section>
</template>

