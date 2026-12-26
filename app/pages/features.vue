<script setup lang="ts">
import { ArrowRight } from '@lucide/vue'
import { useSiteSeo } from '~/seo'

const description =
  'В этой домашней сети к OpenWrt One подключено семь устройств. Посмотрите, как узнать, кто расходует больше всего трафика, и проверить качество связи.'
useSiteSeo('Возможности OWHome для Mac — устройства, трафик и Wi-Fi', description, 'Возможности')
const isDark = inject('isDark', ref(false))
const screens = [
  {
    id: 'overview',
    title: 'Обзор',
    text: 'Проверьте состояние подключения, скорость WAN и задержку на одном экране. Пока окно открыто, данные обновляются каждые 15 секунд. Нажмите на карточку, чтобы перейти к подробностям.',
  },
  {
    id: 'devices',
    title: 'Устройства',
    text: 'Найдите телефон или ноутбук по имени, IP или MAC. При подключении по SSH можно дать устройству локальное имя и отфильтровать список по статусу «В сети».',
  },
  {
    id: 'traffic',
    height: 1060,
    title: 'Трафик',
    text: 'Сравните загрузку и отдачу за последние 10, 30 или 60 минут. График отражает реальный обмен данными. Для итогов за сутки и месяц включите учёт на совместимом роутере.',
    link: '/compatibility#meter',
    action: 'Требования к учёту',
  },
  {
    id: 'diagnostics',
    title: 'Диагностика',
    text: 'Если страницы открываются медленно, сравните время ответа роутера, шлюза провайдера и внешнего адреса. Отдельный замер DNS поможет понять, сколько времени занимает поиск адреса сайта.',
  },
  {
    id: 'wifi',
    title: 'Wi-Fi',
    text: 'В «Диагностике» откройте вкладку Wi-Fi. Сравните диапазоны, каналы и число подключений. Выберите диапазон, чтобы посмотреть сигнал устройств. Доступные показатели зависят от драйвера.',
  },
  {
    id: 'router',
    height: 1176,
    title: 'Роутер',
    text: 'Посмотрите загрузку процессора и расход оперативной памяти. Если у роутера есть датчик, появится температура. При подключении по SSH доступны сведения о пакетах, службах и свободном месте.',
  },
  {
    id: 'settings',
    title: 'Настройки',
    text: 'Переключите тему или откройте сохранённый снимок сети. При подключении к роутеру здесь же можно управлять резервными копиями и завершить сеанс.',
    link: '/guide',
    action: 'Как подключить роутер',
  },
]
const { baseURL } = useRuntimeConfig().app
function screenshot(id: string) {
  const prefix = id === 'overview' ? '' : 'screens/'
  return `${baseURL}${prefix}${id}-${isDark.value ? 'dark' : 'light'}.webp`
}
</script>
<template>
  <div class="wrap pb-20">
    <PageHeading label="OWHome" title="Возможности" :description="description" />
    <nav aria-label="Экраны приложения" class="flex flex-wrap gap-2 pb-10">
      <a
        v-for="screen in screens"
        :key="screen.id"
        :href="'#' + screen.id"
        class="rounded-full border border-line bg-panel px-4 py-2 text-sm font-semibold text-accent hover:bg-raised"
        >{{ screen.title }}</a
      >
    </nav>
    <section
      v-for="(screen, index) in screens"
      :id="screen.id"
      :key="screen.id"
      class="grid items-center gap-8 border-t border-line py-12 md:grid-cols-[1fr_1.8fr] lg:gap-16 lg:py-16"
    >
      <div>
        <h2 class="text-3xl lg:text-4xl">{{ screen.title }}</h2>
        <p class="mt-4 leading-relaxed text-muted">{{ screen.text }}</p>
        <NuxtLink
          v-if="screen.link"
          :to="screen.link"
          class="mt-5 inline-flex items-center gap-2 font-semibold text-brand hover:text-ink"
          >{{ screen.action }} <ArrowRight :size="17"
        /></NuxtLink>
      </div>
      <a
        :href="screenshot(screen.id)"
        :aria-label="'Открыть в полном размере — ' + screen.title"
        class="block cursor-zoom-in overflow-hidden rounded-2xl border border-line shadow-lg shadow-brand/5"
      >
        <img
          :src="screenshot(screen.id)"
          :alt="'OWHome — ' + screen.title"
          :loading="index ? 'lazy' : 'eager'"
          width="1200"
          :height="screen.height ?? 790"
        />
      </a>
    </section>
  </div>
</template>
