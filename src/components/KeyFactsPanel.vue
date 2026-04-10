<script setup lang="ts">
defineProps<{
  facts: Array<{
    label: string
    value: string
    tone?: 'normal' | 'accent'
  }>
}>()
</script>

<template>
  <section class="card panel-stack">
    <div class="section-head">
      <div>
        <p class="section-title">关键属性</p>
        <p class="section-subtitle">流程上下文中的关键值会在这里单独展示。</p>
      </div>
    </div>

    <div class="facts-grid">
      <article
        v-for="fact in facts"
        :key="fact.label"
        class="fact-card"
        :class="{ 'is-accent': fact.tone === 'accent' }"
      >
        <span>{{ fact.label }}</span>
        <strong>{{ fact.value || '-' }}</strong>
      </article>
    </div>
  </section>
</template>

