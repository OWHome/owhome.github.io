<script setup lang="ts">
import { ArrowUpRight } from '@lucide/vue'
import { modulesRepo } from '#shared/extensions'
import { repo } from '~/content'
const { version } = useRuntimeConfig().public
const groups = [
  {
    name: 'Продукт',
    links: [
      ['/features', 'Возможности'],
      ['/modules', 'Расширения'],
      ['/updates', 'Обновления'],
    ],
  },
  {
    name: 'Помощь',
    links: [
      ['/guide', 'Документация'],
      ['/compatibility', 'Совместимость'],
      ['/#faq', 'Частые вопросы'],
    ],
  },
  {
    name: 'Разработка',
    links: [
      ['/developers', 'Разработчикам'],
      [repo, 'Код приложения'],
      [modulesRepo, 'Код расширений'],
    ],
  },
] as const
</script>
<template>
  <footer class="border-t border-line">
    <div
      class="wrap grid grid-cols-2 gap-x-4 gap-y-8 py-12 sm:grid-cols-3 lg:grid-cols-[1.6fr_1fr_1fr_1fr]"
    >
      <div class="col-span-full lg:col-span-1">
        <Brand />
        <p class="mt-3 text-sm text-muted">Версия {{ version }} · Windows, macOS и Linux</p>
      </div>
      <nav
        v-for="group in groups"
        :key="group.name"
        :aria-label="group.name"
        class="flex flex-col items-start gap-3 text-sm"
      >
        <strong class="mb-1">{{ group.name }}</strong>
        <NuxtLink
          v-for="[to, name] in group.links"
          :key="to"
          :to="to"
          class="inline-flex items-center gap-1 text-muted hover:text-brand"
        >
          {{ name }} <ArrowUpRight v-if="to.startsWith('https://')" :size="15" aria-hidden="true" />
        </NuxtLink>
      </nav>
    </div>
    <div
      class="wrap flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line py-6 text-sm text-muted"
    >
      <p class="mr-auto">Независимый проект, не связанный с командой OpenWrt</p>
      <NuxtLink class="hover:text-brand" to="/privacy">Политика обработки данных</NuxtLink>
      <CookieSettings />
    </div>
  </footer>
</template>
