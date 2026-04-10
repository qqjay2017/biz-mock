<script setup lang="ts">
import { ENVIRONMENTS } from '../config/environments'
import type { EnvironmentKey } from '../types/workflow'

defineProps<{
  environment: EnvironmentKey
}>()

const emit = defineEmits<{
  'update:environment': [value: EnvironmentKey]
}>()
</script>

<template>
  <section class="card panel-stack">
    <div class="section-head">
      <div>
        <p class="section-title">环境配置</p>
        <p class="section-subtitle">切换开发环境和测试环境，B/C 域名会一起变更。</p>
      </div>
    </div>

    <div class="toggle-group">
      <button
        v-for="item in Object.values(ENVIRONMENTS)"
        :key="item.key"
        class="toggle-button"
        :class="{ 'is-active': item.key === environment }"
        @click="emit('update:environment', item.key)"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="domain-grid">
      <article class="domain-card">
        <span class="domain-side">B 端域名</span>
        <strong>{{ ENVIRONMENTS[environment].domains.b }}</strong>
      </article>
      <article class="domain-card">
        <span class="domain-side">C 端域名</span>
        <strong>{{ ENVIRONMENTS[environment].domains.c }}</strong>
      </article>
    </div>
  </section>
</template>

