<script setup lang="ts">
import { trackGoal } from '~/siteGoals'
import { scroll } from 'motion'
import { LoaderCircle, Maximize2, X } from '@lucide/vue'

const overview = useTemplateRef('overview')
useLandingMotion(
  overview,
  (el) => {
    const target = el.parentElement!.querySelector<HTMLElement>('.intro')!
    const stop = scroll(
      (progress) => {
        const tilt = 1 - progress
        el.style.transform = tilt
          ? `perspective(1600px) rotateX(${8 * tilt}deg) scale(${1 - 0.04 * tilt})`
          : 'none'
      },
      { target, offset: ['start 80px', 'end 140px'] },
    )
    return () => {
      stop()
      if (!expanded.value) el.style.removeProperty('transform')
    }
  },
  '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
)

const isDark = inject('isDark', ref(false))
const {
  app: { baseURL },
  public: { interactivePreview },
} = useRuntimeConfig()
// The theme bootstrap runs first. Start only the matching still image
// before CSS discovery, even when a saved palette overrides the OS.
if (import.meta.server) {
  useHead({
    script: [
      {
        innerHTML: `(() => {
        const image = document.createElement('link')
        image.rel = 'preload'
        image.as = 'image'
        image.fetchPriority = 'high'
        const theme = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
        const suffix = matchMedia('(width < 640px)').matches ? '-compact' : ''
        image.href = ${JSON.stringify(baseURL)} + 'overview-' + theme + suffix + '.webp'
        document.head.append(image)
      })()`,
      },
    ],
  })
}
const route = useRoute()
const enabled = computed(() => interactivePreview && route.query.preview !== 'static')
const expanded = useState('preview-open', () => false)
const ready = ref(false)
const failed = ref(false)
const frame = useTemplateRef('frame')
const dialog = useTemplateRef('dialog')
const src = baseURL + 'preview/tools/showcase.html'

function open() {
  if (!enabled.value || !dialog.value || dialog.value.open) return
  const layout = overview.value!.querySelector('.screen')!.clientWidth >= 820 ? 'desktop' : 'compact'
  dialog.value.showModal()
  expanded.value = true
  trackGoal('demo_expand', { layout })
}

function close() {
  frame.value?.contentDocument?.removeEventListener('keydown', frameKeydown)
  expanded.value = false
  ready.value = false
  failed.value = false
  dialog.value?.close()
}
watch(enabled, close)
onBeforeUnmount(close)

function frameKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && !event.defaultPrevented) {
    event.preventDefault()
    close()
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

function loaded(event: Event) {
  if (!expanded.value || event.target !== frame.value) return
  const doc = frame.value?.contentDocument
  if (!doc?.querySelector('#app main')) {
    failed.value = true
    return
  }
  syncTheme()
  doc.addEventListener('keydown', frameKeydown)
  ready.value = true
}
</script>

<template>
  <div ref="overview" id="overview" class="mx-auto w-[min(412px,92%)] sm:w-[min(1060px,90%)]">
    <div class="window w-full" :class="{ preview: enabled && !expanded }">
      <div class="toolbar">
        <Wordmark />
        <button v-if="enabled" type="button" aria-haspopup="dialog" @click="open">
          <span class="max-sm:sr-only">Развернуть</span>
          <Maximize2 :size="15" aria-hidden="true" />
        </button>
      </div>
      <div class="relative overflow-clip">
        <div
          class="screen"
          role="img"
          aria-label="Обзор домашней сети в OWHome. К роутеру OpenWrt One подключено семь устройств. На графике видна скорость загрузки и отдачи за последние десять минут"
        ></div>
        <button v-if="enabled" type="button" class="try-demo" aria-haspopup="dialog" @click="open">
          <span class="pill primary sticky inset-y-8">
            Попробовать
            <Maximize2 :size="18" aria-hidden="true" />
          </span>
        </button>
      </div>
    </div>
    <dialog
      ref="dialog"
      class="window"
      aria-label="OWHome с виртуальным роутером"
      @click.self="close"
      @cancel.prevent="close"
      @close="!dialog?.open && close()"
    >
      <div class="toolbar">
        <Wordmark />
        <button type="button" autofocus @click="close">
          <span class="max-sm:sr-only">Закрыть</span>
          <X :size="18" aria-hidden="true" />
        </button>
      </div>
      <div v-if="expanded" class="screen relative overflow-clip" :aria-busy="!ready && !failed">
        <div
          v-if="!ready"
          role="status"
          class="absolute inset-0 grid place-items-center bg-base/65 text-accent"
        >
          <div class="surface flex items-center gap-3 px-5 py-3 text-sm font-bold shadow-lg">
            <template v-if="failed">Не удалось загрузить OWHome</template>
            <template v-else>
              <LoaderCircle :size="22" class="motion-safe:animate-spin" aria-hidden="true" />
              Загружаем OWHome
            </template>
          </div>
        </div>
        <iframe
          v-if="!failed"
          ref="frame"
          :src="src"
          title="OWHome с виртуальным роутером. Можно переключать вкладки"
          class="absolute inset-0 size-full border-0 bg-base motion-safe:transition-opacity motion-safe:duration-300"
          :class="{ 'pointer-events-none opacity-0': !ready }"
          :inert="!ready"
          @load="loaded"
          @error="failed = true"
        />
      </div>
    </dialog>
  </div>
</template>
<style scoped>
@reference '../assets/main.css';
.window {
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
dialog[open] {
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  width: min(1440px, 96vw);
  height: min(1000px, 94dvh);
}

.window::backdrop {
  background: color-mix(in srgb, var(--color-illustration) 65%, transparent);
  backdrop-filter: blur(6px);
}
:global(html:has(#overview dialog:modal)) {
  overflow: hidden;
}
/* The palette is set before first paint. Only the matching Retina asset is fetched. */
.screen {
  background: url('/overview-light.webp') center top / 100% auto no-repeat;
  aspect-ratio: 1200 / 790;
}
html.dark .screen {
  background-image: url('/overview-dark.webp');
}
dialog .screen {
  aspect-ratio: auto;
  height: 100%;
  max-height: none;
  background-size: cover;
}
@media (width < 640px) {
  .screen {
    background-image: url('/overview-light-compact.webp');
    aspect-ratio: auto;
    height: clamp(460px, 76svh, 720px);
    background-size: 100% auto;
    max-height: calc(92vw * 864 / 412 - 5px);
  }
  html.dark .screen {
    background-image: url('/overview-dark-compact.webp');
  }
}
/* Crossfade a fixed blur of the still image without animating the filter. */
.preview .screen::after {
  content: '';
  position: absolute;
  inset: 0;
  background: inherit;
  filter: blur(5px);
  opacity: var(--show-demo, 0);
  transition: opacity 200ms ease;
}
.try-demo {
  @apply absolute inset-0 grid size-full place-items-center bg-base/20;
  opacity: var(--show-demo, 0);
  transition: opacity 200ms ease;
  outline-offset: -4px;
}
.try-demo .pill {
  transform: translateY(calc(6px - var(--show-demo, 0) * 6px));
  transition: transform 200ms ease;
}
.preview:has(.try-demo:focus-visible) {
  --show-demo: 1;
}
@media (hover: hover) {
  .preview:hover {
    --show-demo: 1;
  }
}
.toolbar {
  @apply relative flex h-10 items-center justify-center border-b border-line bg-raised text-[13px] font-bold;
}
.toolbar button {
  @apply absolute right-1 inline-flex h-9 min-w-10 items-center justify-center gap-2 rounded-lg px-3 text-xs font-semibold text-muted hover:bg-panel hover:text-accent;
}
@media (scripting: none) {
  .try-demo,
  .toolbar button {
    display: none;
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
