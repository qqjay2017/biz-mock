import { ref, watch, type Ref } from 'vue'
import { loadFromStorage, saveToStorage } from '../utils/storage'

export function usePersistentState<T>(key: string, initialValue: T): Ref<T> {
  const state = ref(loadFromStorage(key, initialValue)) as Ref<T>

  watch(
    state,
    (value) => {
      saveToStorage(key, value)
    },
    { deep: true },
  )

  return state
}

