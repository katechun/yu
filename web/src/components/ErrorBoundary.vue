<template>
  <div>
    <slot v-if="!error" />
    <a-result v-else status="error" :title="$t('error.title')">
      <template #subTitle>{{ error?.message }}</template>
      <template #extra>
        <a-button type="primary" @click="reload">{{ $t('action.retry') }}</a-button>
      </template>
    </a-result>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref } from 'vue'

export default defineComponent({
  name: 'ErrorBoundary',
  setup() {
    const error = ref<Error | null>(null)

    function reload() {
      error.value = null
      // trigger rerender
      location.reload()
    }

    return {
      error,
      reload,
    }
  },
  errorCaptured(err) {
    this.error = err as Error
    // return false to stop the error from propagating further
    return false
  },
})
</script>
