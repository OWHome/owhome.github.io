<script setup lang="ts">
import { ShieldBan, Gauge, Send, Smartphone, Route } from '@lucide/vue'
import type { extensions } from '#shared/extensions'

defineProps<{ slug: (typeof extensions)[number]['slug'] }>()
const icons = {
  adblock: ShieldBan,
  sqm: Gauge,
  telegram: Send,
  mobile: Smartphone,
  'smart-routing': Route,
}
</script>
<template>
  <span class="grid size-14 place-items-center rounded-2xl bg-brand/10 text-brand">
    <component :is="icons[slug]" :size="28" aria-hidden="true" />
  </span>
</template>
