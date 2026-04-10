<script setup lang="ts">
defineProps<{
  environmentLabel: string
}>()
</script>

<template>
  <section class="hero">
    <div class="hero__content">
      <p class="eyebrow">Business Flow Mock</p>
      <h1>业务流程模拟台</h1>
      <p class="hero__desc">
        用于模拟一条单据从 B 端到 C 端的长链路流转。环境、请求头、流程步骤、日志和关键上下文全部集中在一个页面里。
      </p>
    </div>

    <div class="hero__meta">
      <div class="hero-chip">
        <span>当前环境</span>
        <strong>{{ environmentLabel }}</strong>
      </div>
      <div class="hero-chip">
        <span>日志策略</span>
        <strong>刷新后清空</strong>
      </div>
    </div>
  </section>
</template>

