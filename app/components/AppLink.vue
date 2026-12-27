<script setup lang="ts">
import { ArrowUpRight, Download } from '@lucide/vue'
import { releasesUrl } from '~/content'

defineProps<{ compact?: boolean }>()
const { platform, download } = useDownloadPlatform()
const inDevelopment = computed(() => platform.value === 'intel' || platform.value === 'linux')
</script>

<template>
  <a class="pill primary" :href="releasesUrl" :aria-label="download.label" :title="download.note">
    <AppleIcon v-if="platform === 'mac'" />
    <WindowsIcon v-else-if="platform === 'windows'" />
    <ArrowUpRight v-else-if="inDevelopment" aria-hidden="true" class="size-[1.3em]" />
    <Download v-else aria-hidden="true" class="size-[1.3em]" />
    {{ compact && !inDevelopment ? 'Скачать' : download.label }}
  </a>
</template>
