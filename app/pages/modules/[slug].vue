<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
import { extensions, moduleFilename } from '#shared/extensions'
import { useSiteSeo } from '~/seo'

const slug = useRoute().params.slug
const item = extensions.find((entry) => entry.slug === slug)
if (!item) throw createError({ statusCode: 404, statusMessage: 'Extension not found' })
const title = item.version
  ? `${item.name} ${item.version} — расширение OWHome`
  : `${item.name} — расширение OWHome`
useSiteSeo(title, item.summary, item.name)
</script>
<template>
  <article class="wrap pb-20">
    <NuxtLink
      class="mt-10 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      to="/modules"
      ><ArrowLeft :size="16" /> Все расширения</NuxtLink
    >
    <div class="my-10 flex items-center gap-5">
      <ExtensionIcon :slug="item.slug" />
      <div>
        <p v-if="item.version" class="mb-1 font-mono text-sm text-muted">v{{ item.version }}</p>
        <h1 class="text-3xl sm:text-5xl">{{ item.name }}</h1>
      </div>
    </div>
    <div
      class="grid items-start gap-8 md:gap-16"
      :class="item.version ? 'md:grid-cols-[1.7fr_1fr]' : 'max-w-3xl'"
    >
      <div class="leading-relaxed">
        <p class="text-xl leading-relaxed">{{ item.summary }}</p>
        <ExtensionDownload v-if="item.version" :item="item" class="mt-6" />
        <h2 class="mt-10 mb-5 text-3xl">Как настроить</h2>
        <p v-if="item.version">
          Сохраните резервную копию роутера
          и <NuxtLink to="/guide#extensions" class="font-semibold text-brand hover:underline"
            >установите пакет</NuxtLink
          >
          <code class="break-all text-sm">{{ moduleFilename(item) }}</code>
        </p>
        <ol
          class="my-7 list-decimal space-y-4 pl-5 text-[var(--ui-text)] marker:font-bold marker:text-brand"
        >
          <li v-for="step in item.setup" :key="step" class="pl-1">{{ step }}</li>
        </ol>
        <p class="border-l-2 border-brand pl-5 text-muted">{{ item.note }}</p>
        <section v-if="item.slug === 'adblock'" id="external" class="mt-10 space-y-4">
          <h2 class="text-2xl">Внешние обращения</h2>
          <p>
            Роутер загружает выбранные файлы по HTTPS при подключении базы, восстановлении из
            копии на компьютере и ручном обновлении. Оба списка AdGuard приходят с
            <code class="break-all">filters.adtidy.org</code>, а ShadowWhisperer Ads — с
            <code class="break-all">raw.githubusercontent.com</code>.
          </p>
          <p>
            Сервер видит внешний IP-адрес подключения и имя запрошенного файла. Роутер не отправляет
            источникам DNS-запросы устройств, историю посещений, локальную базу или личный чёрный список.
          </p>
          <p>
            При включённой ежедневной проверке роутер запрашивает базы раз в сутки и после
            перезагрузки. Если загрузка не удалась, он повторит попытку через час. Чтобы остановить
            автоматические запросы, выключите «Проверять раз в сутки» и примените изменения.
            Уже загруженные правила продолжат работать.
          </p>
          <p>
            Для работы только с локальными правилами отключите все три базы и примените изменения.
            Закрытие приложения или удаление расширения на компьютере не останавливает задачи на роутере.
          </p>
        </section>
      </div>
      <aside v-if="item.version" class="surface p-7">
        <h2 class="text-2xl">Требования</h2>
        <p class="my-4 leading-relaxed text-muted">{{ item.requirements }}</p>
        <NuxtLink to="/compatibility" class="font-semibold text-brand hover:underline"
          >Совместимость →</NuxtLink
        >
      </aside>
    </div>
  </article>
</template>
