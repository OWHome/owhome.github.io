<script setup lang="ts">
import { Download } from '@lucide/vue'
import { moduleDownloadUrl, type PublishedExtension } from '#shared/extensions'

defineProps<{ item: PublishedExtension; compact?: boolean }>()
</script>

<template>
  <a
    :href="moduleDownloadUrl(item)"
    :aria-label="`Скачать ${item.name} ${item.version} (.owh)`"
    class="pill primary"
    :class="{ compact }"
  >
    <Download :size="compact ? 16 : 19" aria-hidden="true" />
    {{ compact ? 'Скачать' : 'Скачать .owh' }}
  </a>
</template>

<style scoped>
.pill.compact {
  height: 40px;
  padding-inline: 16px;
  gap: 7px;
  font-size: 14px;
}
</style>
