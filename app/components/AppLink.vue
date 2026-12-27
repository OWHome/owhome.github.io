<script setup lang="ts">
import { Download } from '@lucide/vue'
import { releasesUrl } from '~/content'

defineProps<{ compact?: boolean }>()
const { download } = useDownloadPlatform()
</script>

<template>
  <a class="pill primary" :href="releasesUrl" :aria-label="download.label" :title="download.note">
    <AppleIcon v-if="download.icon === 'apple'" />
    <WindowsIcon v-else-if="download.icon === 'windows'" />
    <LinuxIcon v-else-if="download.icon === 'linux'" />
    <Download v-else aria-hidden="true" class="size-[1.3em]" />
    {{ compact ? 'Скачать' : download.label }}
  </a>
</template>
