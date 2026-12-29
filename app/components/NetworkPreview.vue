<script setup lang="ts">
import { trackGoal } from '~/siteGoals'
import { LoaderCircle, Maximize2, X } from '@lucide/vue'

const isDark = inject('isDark', ref(false))
const { baseURL } = useRuntimeConfig().app
const image = computed(() => baseURL + (isDark.value ? 'overview-dark' : 'overview-light'))
const route = useRoute()
const { interactivePreview } = useRuntimeConfig().public
const enabled = computed(() => interactivePreview && route.query.preview !== 'static')
const ready = ref(false)
const failed = ref(false)
const interactive = computed(() => enabled.value && !failed.value)
const viewport = ref<HTMLElement>()
const frame = ref<HTMLIFrameElement>()
const dialog = ref<HTMLDialogElement>()
const inlineHeight = ref<number>()
const expanded = computed(() => inlineHeight.value !== undefined)
const width = ref(0)
const src = baseURL + 'preview/tools/showcase.html'
const desktop = computed(() => !expanded.value && width.value >= 820)
let observer: ResizeObserver
onMounted(() => {
  width.value = viewport.value!.clientWidth
  observer = new ResizeObserver(([entry]) => {
    if (entry) width.value = entry.contentRect.width
  })
  observer.observe(viewport.value!)
  // The server-rendered iframe can finish loading before Vue attaches its listener.
  const doc = frame.value?.contentDocument
  if (doc?.readyState === 'complete' && doc.URL !== 'about:blank') loaded()
})
onUnmounted(() => observer.disconnect())
watch(enabled, () => {
  dialog.value?.close()
  ready.value = false
  failed.value = false
})

function setExpanded(open: boolean) {
  const el = dialog.value
  if (!el || el.open === open) return

  if (open) {
    inlineHeight.value = el.offsetHeight
    el.showModal()
    trackGoal('demo_expand', { layout: width.value >= 820 ? 'desktop' : 'compact' })
  } else {
    el.close()
    inlineHeight.value = undefined
    width.value = viewport.value!.clientWidth
  }
}

function frameKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented && dialog.value?.open) {
    event.preventDefault()
    setExpanded(false)
  }
}

function syncTheme() {
  const root = frame.value?.contentDocument?.documentElement
  if (!root) return
  root.classList.toggle('dark', isDark.value)
  root.classList.toggle('light', !isDark.value)
  root.style.colorScheme = isDark.value ? 'dark' : 'light'
}
watch(isDark, syncTheme)
function loaded() {
  syncTheme()
  frame.value?.contentDocument?.addEventListener('keydown', frameKeydown)
  ready.value = !!frame.value?.contentDocument?.querySelector('#app main')
  failed.value = !ready.value
}
</script>

<template>
  <div
    id="overview"
    class="mx-auto w-[min(412px,92%)] sm:w-[min(1060px,90%)]"
    :style="{ height: inlineHeight && inlineHeight + 'px' }"
  >
    <dialog
      ref="dialog"
      class="window w-full"
      aria-label="OWHome с виртуальным роутером"
      @click.self="setExpanded(false)"
      @cancel.prevent="setExpanded(false)"
      @close="inlineHeight = undefined"
    >
      <div
        class="toolbar relative h-10 items-center justify-center border-b border-line bg-raised text-[13px] font-bold sm:flex"
        :class="interactive ? 'flex' : 'hidden'"
      >
        <Wordmark />
        <button
          v-if="ready"
          type="button"
          :aria-haspopup="expanded ? undefined : 'dialog'"
          class="absolute right-1 inline-flex h-9 min-w-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold text-muted hover:bg-panel hover:text-accent"
          @click="setExpanded(!expanded)"
        >
          <span class="max-sm:sr-only">{{ expanded ? 'Закрыть' : 'Развернуть' }}</span>
          <X v-if="expanded" :size="18" aria-hidden="true" />
          <Maximize2 v-else :size="15" aria-hidden="true" />
        </button>
      </div>
      <div ref="viewport" class="relative overflow-clip" :class="{ interactive }">
        <picture v-if="!interactive">
          <source media="(width < 640px)" :srcset="image + '-compact.webp'" width="412" height="864" />
          <img
            :src="image + '.webp'"
            width="1200"
            height="790"
            class="w-full"
            fetchpriority="high"
            alt="Обзор домашней сети в OWHome. К роутеру OpenWrt One подключено семь устройств. На графике видна скорость загрузки и отдачи за последние десять минут"
          />
        </picture>
        <div
          v-else-if="!ready"
          role="status"
          class="absolute inset-0 grid place-items-center text-accent"
        >
          <LoaderCircle :size="28" class="motion-safe:animate-spin" aria-hidden="true" />
          <span class="sr-only">Загружаем OWHome</span>
        </div>
        <iframe
          v-if="interactive"
          ref="frame"
          loading="lazy"
          :src="src"
          title="OWHome с виртуальным роутером. Можно переключать вкладки"
          class="absolute left-0 top-0 origin-top-left border-0 motion-safe:transition-opacity"
          :class="{ 'pointer-events-none opacity-0': !ready }"
          :inert="!ready"
          :style="{
            width: desktop ? '1200px' : '100%',
            height: desktop ? '790px' : '100%',
            transform: desktop ? 'scale(' + width / 1200 + ')' : undefined,
          }"
          @load="loaded"
        />
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.window {
  container-type: inline-size;
  max-width: none;
  max-height: none;
  color: inherit;
  padding: 0;
  margin: auto;
  overflow: clip;
  border: 1px solid var(--ui-border);
  border-radius: 20px;
  background: var(--stage);
  box-shadow:
    0 0 0 5px color-mix(in srgb, var(--ui-bg) 36%, transparent),
    0 28px 80px var(--shadow),
    0 3px 14px var(--wash);
}
/* Keep the same iframe mounted when the dialog moves into the top layer. */
.window:not([open]) {
  display: block;
  position: static;
}
.window[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  width: min(1440px, 96vw);
  height: min(1000px, 94dvh);
}
.window[open] .interactive {
  aspect-ratio: auto;
  height: 100%;
}
.window::backdrop {
  background: color-mix(in srgb, var(--color-illustration) 65%, transparent);
  backdrop-filter: blur(6px);
}
:global(html:has(#overview dialog:modal)) {
  overflow: hidden;
}
.interactive {
  aspect-ratio: 1200 / 790;
}
@container (width < 820px) {
  .interactive {
    aspect-ratio: auto;
    height: clamp(460px, 76svh, 720px);
  }
}
@media (scripting: none) {
  .interactive {
    height: auto;
    aspect-ratio: 1200 / 790;
    background: url('/overview-light.webp') center top / cover;
  }
  html.dark .interactive {
    background-image: url('/overview-dark.webp');
  }
  .interactive > * {
    display: none;
  }
  @media (width < 640px) {
    .interactive {
      aspect-ratio: 412 / 864;
      background-image: url('/overview-light-compact.webp');
    }
    html.dark .interactive {
      background-image: url('/overview-dark-compact.webp');
    }
  }
}
.toolbar::before {
  content: '';
  position: absolute;
  left: 18px;
  border-radius: 50%;
  width: 12px;
  height: 12px;
  background: #ff6159;
  box-shadow:
    20px 0 #ffbd44,
    40px 0 #29c840;
}
</style>
