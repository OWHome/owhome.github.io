<script setup lang="ts">
import { releasesUrl } from '~/content'

defineProps<{ compact?: boolean }>()
</script>

<template>
  <a class="pill primary" :href="releasesUrl" aria-label="Скачать для Mac">
    <AppleIcon /> {{ compact ? 'Скачать' : 'Скачать для Mac' }}
  </a>
</template>
