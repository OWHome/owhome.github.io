<script setup lang="ts">
import { repo } from '~/content'

defineProps<{ compact?: boolean }>()
const { downloadUrl } = useRuntimeConfig().public
</script>

<template>
  <a
    class="pill primary"
    :href="downloadUrl || repo"
    :aria-label="downloadUrl ? 'Скачать для Mac' : 'Исходный код OWHome на GitHub'"
  >
    <template v-if="downloadUrl"> <AppleIcon /> {{ compact ? 'Скачать' : 'Скачать для Mac' }} </template>
    <template v-else> <GitHubIcon /> {{ compact ? 'Исходники' : 'Исходный код' }} </template>
  </a>
</template>
