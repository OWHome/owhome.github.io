<script setup lang="ts">
defineProps<{ label: string; title: string; description: string }>()
</script>
<template>
  <div class="pt-12 pb-10 md:pt-20 md:pb-16">
    <p class="kicker">{{ label }}</p>
    <h1 class="text-4xl sm:text-6xl">{{ title }}</h1>
    <p class="mt-5 max-w-2xl text-lg text-muted">{{ description }}</p>
  </div>
</template>
