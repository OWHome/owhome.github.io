<script setup lang="ts">
import { useSiteSeo } from '~/seo'

const { counterId } = useSitePrivacy()
const description = 'Здесь можно отключить Яндекс Метрику для этого браузера или снова включить её.'
useSiteSeo('Настройки аналитики — OWHome', description, 'Настройки аналитики')
</script>

<template>
  <article class="wrap pb-20">
    <PageHeading label="OWHome" title="Настройки аналитики" :description="description" />
    <div v-if="counterId" class="mb-6">
      <AnalyticsToggle />
      <noscript>Без JavaScript счётчик не работает.</noscript>
    </div>
    <p v-else class="mb-6">Аналитика отключена.</p>
    <NuxtLink class="text-accent underline" to="/privacy#statistics">Политика обработки данных</NuxtLink>
  </article>
</template>
