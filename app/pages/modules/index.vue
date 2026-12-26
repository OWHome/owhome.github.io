<script setup lang="ts">
import { ArrowRight, CodeXml } from '@lucide/vue'
import { extensions } from '#shared/extensions'
import { useSiteSeo } from '~/seo'

const description =
  'Добавьте в OWHome нужные функции. Расширения поставляются отдельно от приложения в подписанных файлах .owh.'
useSiteSeo('Расширения OWHome — каталог и требования к роутеру', description, 'Расширения')
</script>
<template>
  <div class="wrap pb-20">
    <PageHeading label="OWHome" title="Расширения" :description="description" />
    <section
      id="overview"
      aria-label="Каталог расширений"
      class="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
    >
      <NuxtLink
        v-for="item in extensions"
        :key="item.slug"
        :to="'/modules/' + item.slug"
        class="surface group flex flex-col p-7 hover:-translate-y-1 hover:shadow-lg hover:shadow-brand/10"
      >
        <div class="mb-6 flex items-center justify-between">
          <ExtensionIcon :slug="item.slug" />
          <span class="font-mono text-sm text-muted">v{{ item.version }}</span>
        </div>
        <h2 class="text-2xl">{{ item.name }}</h2>
        <p class="mt-3 mb-7 leading-relaxed text-muted">{{ item.summary }}</p>
        <span class="mt-auto inline-flex items-center gap-2 font-semibold text-brand"
          >Как настроить <ArrowRight :size="17" class="transition-transform group-hover:translate-x-1"
        /></span>
      </NuxtLink>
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
      Уже есть файл .owh?
      <NuxtLink to="/guide#extensions" class="font-semibold text-brand hover:underline"
        >Как установить расширение →</NuxtLink
      >
    </p>
  </div>
</template>
