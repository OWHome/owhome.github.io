<script setup lang="ts">
import { clearMetrikaStorage, startMetrika } from '~/metrika'

const { counterId } = useSitePrivacy()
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
      if (active) onCleanup(startMetrika(counterId, baseURL, path))
      else clearMetrikaStorage()
    },
    { immediate: true, flush: 'sync' },
  )

  watch(
    preference,
    (value, _, onCleanup) => {
      visible.value = false
      if (value !== 'new') return
      const timer = setTimeout(() => {
        visible.value = true
      }, 1000)
      onCleanup(() => clearTimeout(timer))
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
        aria-label="Уведомление о cookie"
        class="cookie-panel fixed z-50 overflow-y-auto rounded-2xl bg-black/90 p-4 text-white shadow-lg sm:p-6 print:hidden"
      >
        <p class="font-semibold">Используем cookie</p>
        <p class="mt-2 text-sm leading-relaxed text-white/80">
          Сайт использует cookie Яндекс Метрики. Как отключить аналитику, читайте в
          <NuxtLink class="underline underline-offset-3" to="/privacy#statistics" @click="save('seen')"
            >политике обработки данных</NuxtLink
          >.
        </p>
        <button
          class="mt-4 min-h-11 w-full rounded-xl bg-white/15 text-sm font-semibold hover:bg-white/25"
          @click="save('seen')"
        >
          Хорошо
        </button>
      </section>
    </Transition>
  </Teleport>
</template>

<style scoped>
.cookie-panel {
  bottom: max(12px, env(safe-area-inset-bottom));
  right: max(12px, env(safe-area-inset-right));
  width: min(300px, 100% - 24px);
  max-height: calc(100dvh - 32px);
}
@media (width < 480px) {
  .cookie-panel {
    width: calc(100% - 24px);
  }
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
