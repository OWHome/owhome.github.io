<script setup lang="ts">
import { ArrowRight, CodeXml } from '@lucide/vue'
import { extensions, modulesRepo } from '#shared/extensions'
import { useSiteSeo } from '~/seo'

const description =
  'Скачайте подписанные файлы .owh для OWHome. Выберите фильтр рекламы, SQM, уведомления в Telegram или мобильную панель для iPhone.'
useSiteSeo('Расширения OWHome для OpenWrt — скачать и настроить', description, 'Расширения')
</script>
<template>
  <div class="wrap pb-20">
    <PageHeading label="OWHome" title="Расширения" :description="description" />
    <section
      id="overview"
      aria-label="Каталог расширений"
      class="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      <article
        v-for="item in extensions"
        :key="item.slug"
        class="surface group relative flex flex-col p-7 transition-transform hover:-translate-y-1 hover:shadow-lg hover:shadow-brand/10"
      >
        <div class="mb-6 flex items-center justify-between">
          <ExtensionIcon :slug="item.slug" />
          <span v-if="item.version" class="font-mono text-sm text-muted">v{{ item.version }}</span>
        </div>
        <h2 class="text-2xl">{{ item.name }}</h2>
        <p class="mt-3 mb-7 leading-relaxed text-muted">{{ item.summary }}</p>
        <div class="mt-auto flex flex-wrap items-center justify-between gap-3">
          <NuxtLink
            :to="'/modules/' + item.slug"
            :aria-label="'Как настроить ' + item.name"
            class="inline-flex items-center gap-2 font-semibold text-brand after:absolute after:inset-0"
          >
            Как настроить
            <ArrowRight :size="17" class="transition-transform group-hover:translate-x-1" />
          </NuxtLink>
          <ExtensionDownload v-if="item.version" :item="item" compact class="relative" />
        </div>
      </article>
      <NuxtLink
        id="start"
        to="/developers"
        class="flex flex-col items-start rounded-3xl bg-linear-to-br from-illustration via-canopy to-moss p-7 text-white hover:-translate-y-1"
      >
        <CodeXml class="mb-6 size-14 rounded-2xl bg-white/10 p-3 text-glow" />
        <h2 class="text-2xl">Своё расширение</h2>
        <p class="mt-3 mb-7 leading-relaxed text-white/85">
          Добавьте карточки с показателями роутера и собственный порог предупреждения о нехватке памяти.
        </p>
        <span class="mt-auto inline-flex items-center gap-2 font-semibold text-glow"
          >Открыть SDK <ArrowRight :size="17"
        /></span>
      </NuxtLink>
    </section>
    <p class="mt-9 leading-relaxed text-muted">
      <a :href="modulesRepo" class="font-semibold text-brand hover:underline"
        >Исходники расширений на GitHub</a
      >
      <span class="mx-2" aria-hidden="true">·</span>
      <NuxtLink to="/guide#extensions" class="font-semibold text-brand hover:underline"
        >Как установить расширение →</NuxtLink
      >
    </p>
  </div>
</template>
