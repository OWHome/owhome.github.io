<script setup lang="ts">
import { releasesUrl } from '~/content'

defineProps<{ compact?: boolean }>()
const { downloadUrl } = useRuntimeConfig().public
</script>

<template>
  <a class="pill primary" :href="downloadUrl || releasesUrl" aria-label="Скачать для Mac">
    <AppleIcon /> {{ compact ? 'Скачать' : 'Скачать для Mac' }}
  </a>
</template>
