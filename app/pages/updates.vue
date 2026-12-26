<script setup lang="ts">
import { useSiteSeo } from '~/seo'

const { version } = useRuntimeConfig().public
const description =
  'Что изменилось в OWHome для Mac. История обновлений приложения, новые функции и изменения в настройках.'
useSiteSeo('Обновления OWHome — история версий для Mac', description, 'История версий')
const releases = [
  [
    '0.3.3',
    'Подключения и настройки',
    'Telegram и iPhone получили отдельные вкладки в «Подключениях». Выбор темы, импорт снимка, отключение от роутера и резервные копии теперь в «Настройках». Для новых экранов подключений нужны расширения версии 1.3.0 или новее.',
  ],
  [
    '0.3.2',
    'Подсказки при входе',
    'На экране подключения появились подсказки для адреса, пользователя и порта SSH. «Фильтр рекламы» теперь устанавливается через «Расширения».',
  ],
  [
    '0.3.1',
    'Несколько пакетов за один раз',
    'Теперь можно выбрать или перетащить в окно несколько архивов .owh. Для каждого пакета приложение отдельно запрашивает права и показывает результат.',
  ],
  [
    '0.3.0',
    'Новый обзор сети',
    'В обзоре появились переходы к деталям. Трафик, диагностика и сведения о роутере получили отдельные экраны. При переходе с мобильной панели 0.2.0 нужно удалить старую панель и профиль сертификата, затем привязать iPhone заново.',
  ],
  [
    '0.2.0',
    'Подключение по SSH',
    'Приложение научилось читать состояние роутера напрямую. В обзоре видны устройства, скорость WAN и состояние Wi-Fi.',
  ],
  [
    '0.1.0',
    'Первая сборка для Mac',
    'Появились локальные снимки сети, графики трафика и режим показа со скрытыми данными.',
  ],
] as const
</script>
<template>
  <div class="wrap pb-20">
    <PageHeading label="История версий" title="Обновления" :description="description" />
    <article
      v-for="[number, title, summary] in releases"
      :key="number"
      class="grid items-start gap-5 border-t border-line py-9 md:grid-cols-[1fr_3fr]"
    >
      <div class="flex items-center gap-3">
        <span class="font-mono text-lg text-brand">{{ number }}</span>
        <span
          v-if="number === version"
          class="rounded-full bg-raised px-3 py-1 text-xs font-bold text-brand"
          >Текущая</span
        >
      </div>
      <div class="max-w-2xl">
        <h2 class="text-2xl md:text-3xl">{{ title }}</h2>
        <p class="my-4 leading-relaxed text-muted">{{ summary }}</p>
        <AppLink v-if="number === version" class="mt-2" />
      </div>
    </article>
  </div>
</template>
