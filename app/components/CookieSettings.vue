<script setup lang="ts">
import { Cookie, X } from '@lucide/vue'
import { clearMetrikaStorage, startMetrika } from '~/metrika'

const { counterId } = useSitePrivacy()
const {
  app: { baseURL },
  public: { siteUrl },
} = useRuntimeConfig()
const route = useRoute()
const path = computed(() => route.path)
const key = 'owh-privacy-v1-' + (counterId ?? 'notice')
const lifetime = 180 * 86400000
const visible = ref(false)
const trigger = useTemplateRef('trigger')
const panel = useTemplateRef('panel')
const choice = ref<boolean>()
let openedFromFooter = false
let expiry: ReturnType<typeof setTimeout> | undefined

function scheduleExpiry(remaining: number) {
  // Browser timers are limited to roughly 24 days.
  clearTimeout(expiry)
  expiry = setTimeout(sync, Math.min(remaining, 2_000_000_000))
}

function sync() {
  clearTimeout(expiry)
  let value
  try {
    value = JSON.parse(localStorage.getItem(key) || 'null')
  } catch {
    // Missing, inaccessible or invalid storage never grants consent.
  }
  const remaining = typeof value?.at === 'number' ? value.at + lifetime - Date.now() : 0
  if (typeof value?.allow === 'boolean' && remaining > 0 && remaining <= lifetime) {
    choice.value = value.allow
    scheduleExpiry(remaining)
  } else {
    choice.value = undefined
    try {
      localStorage.removeItem(key)
    } catch {
      /* Storage is disabled. */
    }
  }
  visible.value = choice.value === undefined
}

function close() {
  visible.value = false
  if (openedFromFooter) trigger.value?.focus({ preventScroll: true })
  openedFromFooter = false
}

async function open() {
  openedFromFooter = true
  visible.value = true
  await nextTick()
  panel.value?.focus({ preventScroll: true })
}

function choose(allow: boolean) {
  try {
    localStorage.setItem(key, JSON.stringify({ allow, at: Date.now() }))
    scheduleExpiry(lifetime)
  } catch {
    // A previous permission must not survive a failed attempt to save a refusal.
    clearTimeout(expiry)
    try {
      localStorage.removeItem(key)
    } catch {
      /* Storage is disabled. */
    }
  }
  choice.value = allow
  close()
}

watch(
  choice,
  (allow, previous, onCleanup) => {
    if (!counterId || (siteUrl && new URL(siteUrl).origin !== location.origin)) return
    if (allow) onCleanup(startMetrika(counterId, baseURL, path))
    else if (previous || allow === false) clearMetrikaStorage()
  },
  { flush: 'sync' },
)

onMounted(() => {
  sync()
  const controller = new AbortController()
  const options = { signal: controller.signal }
  window.addEventListener(
    'storage',
    (event) => {
      if (event.key === key || event.key === null) sync()
    },
    options,
  )
  window.addEventListener(
    'pageshow',
    (event) => {
      if (event.persisted) sync()
    },
    options,
  )
  onScopeDispose(() => {
    controller.abort()
    clearTimeout(expiry)
  })
})
</script>

<template>
  <button ref="trigger" class="hover:text-brand" :aria-expanded="visible" @click="open">
    Настройки cookie
  </button>
  <Teleport v-if="visible" to="body">
    <section
      ref="panel"
      tabindex="-1"
      aria-labelledby="cookie-title"
      class="surface cookie-panel fixed z-50 overflow-y-auto p-5 text-sm text-ink sm:p-6"
      @keydown.esc="close"
    >
      <div class="flex items-center gap-2">
        <Cookie class="text-accent" :size="22" aria-hidden="true" />
        <h2 id="cookie-title" class="text-xl">
          {{ counterId ? 'Cookie и аналитика' : 'Файлы cookie' }}
        </h2>
        <button
          class="header-action -my-2 -mr-2 ml-auto"
          aria-label="Закрыть без изменений"
          @click="close"
        >
          <X />
        </button>
      </div>
      <p class="mt-3 leading-relaxed text-muted">
        Сайт запоминает тему оформления в cookie.
        <template v-if="counterId">
          С вашего согласия Яндекс Метрика использует cookie и данные браузера, чтобы мы видели, какие
          страницы посещают чаще. Выбор можно изменить внизу сайта.
        </template>
        <template v-else>Аналитика отключена.</template>
      </p>
      <p v-if="counterId && choice !== undefined" class="mt-2 font-semibold">
        {{ choice ? 'Аналитика разрешена' : 'Разрешены только необходимые cookie' }}
      </p>
      <div
        class="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-semibold text-accent underline underline-offset-4"
      >
        <NuxtLink to="/privacy" @click="close">Политика обработки данных</NuxtLink>
        <NuxtLink v-if="counterId" to="/consent" @click="close">Текст согласия</NuxtLink>
      </div>
      <div v-if="counterId" class="mt-5 grid gap-2 min-[480px]:grid-cols-2">
        <button class="pill" @click="choose(false)">
          {{ choice ? 'Отозвать согласие' : 'Только необходимые' }}
        </button>
        <button class="pill primary" @click="choose(true)">Разрешить аналитику</button>
      </div>
      <button v-else class="pill primary mt-4" @click="choose(false)">Понятно</button>
    </section>
  </Teleport>
</template>

<style scoped>
.cookie-panel {
  bottom: max(12px, env(safe-area-inset-bottom));
  right: max(12px, env(safe-area-inset-right));
  width: min(460px, 100% - 24px);
  max-height: calc(100dvh - 32px);
  box-shadow: 0 10px 48px var(--shadow);
}
.cookie-panel .pill {
  font-size: 14px;
  height: 44px;
  padding-inline: 12px;
}
</style>
