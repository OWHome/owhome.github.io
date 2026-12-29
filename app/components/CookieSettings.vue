<script setup lang="ts">
import { Cookie, X } from '@lucide/vue'
import { clearMetrikaStorage, startMetrika } from '~/metrika'

const { counterId } = useSitePrivacy()
const { platform } = useDownloadPlatform()
const {
  app: { baseURL },
  public: { siteUrl },
} = useRuntimeConfig()
const route = useRoute()
const { key, preference, enabled, temporary, restore, save } = useAnalyticsPreference()
const visible = ref(false)

onMounted(() => {
  if (!counterId || (siteUrl && new URL(siteUrl).origin !== location.origin)) return
  const controller = new AbortController()
  const options = { signal: controller.signal }
  const path = computed(() => route.path)

  if (new URLSearchParams(location.search).has('nometrika')) save('off')
  else restore()

  watch(
    enabled,
    (active, _, onCleanup) => {
      if (active) onCleanup(startMetrika(counterId, baseURL, path, platform))
      else clearMetrikaStorage()
    },
    { immediate: true, flush: 'sync' },
  )

  watch(
    preference,
    (value, _, onCleanup) => {
      visible.value = false
      if (value !== 'new') return
      let timer: ReturnType<typeof setTimeout>
      function schedule() {
        clearTimeout(timer)
        if (!document.hidden && !visible.value) {
          timer = setTimeout(() => {
            visible.value = true
          }, 1000)
        }
      }
      schedule()
      document.addEventListener('visibilitychange', schedule)
      onCleanup(() => {
        clearTimeout(timer)
        document.removeEventListener('visibilitychange', schedule)
      })
    },
    { immediate: true },
  )

  window.addEventListener(
    'storage',
    (event) => {
      if (event.key === key || event.key === null) restore()
    },
    options,
  )
  window.addEventListener(
    'pageshow',
    (event) => {
      if (event.persisted && !temporary.value) restore()
    },
    options,
  )
  onScopeDispose(() => controller.abort())
})
</script>

<template>
  <AnalyticsToggle />
  <Teleport to="body">
    <Transition name="notice">
      <section
        v-if="visible"
        aria-labelledby="cookie-title"
        class="surface cookie-panel fixed z-50 overflow-y-auto p-5 text-sm text-ink sm:p-6 print:hidden"
        @keydown.esc="save('seen')"
      >
        <div class="flex items-center gap-2">
          <Cookie class="text-accent" :size="22" aria-hidden="true" />
          <h2 id="cookie-title" class="text-xl">Cookie и аналитика</h2>
          <button
            class="header-action -my-2 -mr-2 ml-auto"
            aria-label="Закрыть уведомление"
            @click="save('seen')"
          >
            <X />
          </button>
        </div>
        <p class="mt-3 leading-relaxed text-muted">
          Сайт запоминает тему оформления в cookie. Яндекс Метрика использует cookie и данные браузера,
          чтобы мы видели, какие страницы посещают чаще. Отключить аналитику можно внизу сайта.
        </p>
        <div
          class="mt-3 flex flex-wrap gap-x-4 gap-y-2 font-semibold text-accent underline underline-offset-4"
        >
          <NuxtLink to="/privacy#statistics" @click="save('seen')">Политика обработки данных</NuxtLink>
          <NuxtLink to="/consent" @click="save('seen')">Настройки аналитики</NuxtLink>
        </div>
        <div class="mt-5 grid gap-2 min-[480px]:grid-cols-2">
          <button class="pill" @click="save('off')">Отключить аналитику</button>
          <button class="pill primary" @click="save('seen')">Хорошо</button>
        </div>
      </section>
    </Transition>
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
@media (prefers-reduced-motion: no-preference) {
  .notice-enter-active,
  .notice-leave-active {
    transition:
      opacity 0.25s,
      transform 0.25s;
  }
  .notice-enter-from,
  .notice-leave-to {
    opacity: 0;
    transform: translateY(16px);
  }
}
</style>
