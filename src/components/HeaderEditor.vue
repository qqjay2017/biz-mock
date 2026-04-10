<script setup lang="ts">
interface FieldDefinition {
  key: string
  label: string
  placeholder: string
}

const props = defineProps<{
  title: string
  description: string
  fields: FieldDefinition[]
  fixedHeaders: Record<string, string>
  modelValue: Record<string, string>
}>()

const emit = defineEmits<{
  'update:modelValue': [value: Record<string, string>]
}>()

function updateField(key: string, value: string) {
  emit('update:modelValue', {
    ...props.modelValue,
    [key]: value,
  })
}
</script>

<template>
  <section class="card panel-stack">
    <div class="section-head">
      <div>
        <p class="section-title">{{ title }}</p>
        <p class="section-subtitle">{{ description }}</p>
      </div>
    </div>

    <div class="form-grid">
      <label
        v-for="field in fields"
        :key="field.key"
        class="field"
      >
        <span>{{ field.label }}</span>
        <input
          :value="modelValue[field.key] ?? ''"
          :placeholder="field.placeholder"
          @input="updateField(field.key, ($event.target as HTMLInputElement).value)"
        />
      </label>
    </div>

    <div class="fixed-headers">
      <p class="mini-label">固定请求头</p>

      <div class="fixed-headers__list">
        <div
          v-for="(value, key) in fixedHeaders"
          :key="key"
          class="header-row"
        >
          <code>{{ key }}</code>
          <span>{{ value }}</span>
        </div>
      </div>
    </div>
  </section>
</template>

