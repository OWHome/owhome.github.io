<script setup lang="ts">
import { ArrowUpRight, ChevronDown, List } from '@lucide/vue'

const props = defineProps<{ sections: Record<string, string>; source: string }>()
const toc = useTemplateRef('toc')
const trigger = useTemplateRef('trigger')
const entries = computed(() => Object.entries(props.sections))
const active = ref(0)
const open = ref(false)

function closeOutside(event: Event) {
  if (open.value && !toc.value?.contains(event.target as Node)) open.value = false
}

function escape() {
  if (!open.value) return
  open.value = false
  trigger.value?.focus()
}

onMounted(() => {
  const sections = entries.value.map(([id]) => document.getElementById(id))
  function update() {
    // У нескольких последних якорей может быть одна и та же позиция прокрутки.
    if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
      const target = sections.findIndex(
        (section) =>
          section && '#' + section.id === location.hash && section.getBoundingClientRect().top >= 0,
      )
      active.value = target >= 0 ? target : sections.length - 1
      return
    }
    const line = Math.max(90, Math.min(160, window.innerHeight * 0.2))
    active.value = Math.max(
      0,
      sections.findLastIndex((section) => section && section.getBoundingClientRect().top <= line),
    )
  }

  update()
  const controller = new AbortController()
  const options = { signal: controller.signal, passive: true }
  window.addEventListener('scroll', update, options)
  window.addEventListener('resize', update, options)
  window.addEventListener('hashchange', update, options)
  document.addEventListener('pointerdown', closeOutside, options)
  document.addEventListener('focusin', closeOutside, options)
  onBeforeUnmount(() => controller.abort())
})
</script>

<template>
  <nav
    ref="toc"
    aria-label="На этой странице"
    class="sticky top-0 z-10 bg-base/95 text-[15px] backdrop-blur md:top-10 md:bg-transparent md:backdrop-blur-none"
    @keydown.esc="escape"
  >
    <p class="mb-3 hidden font-bold md:block">На этой странице</p>
    <button
      ref="trigger"
      class="flex h-14 w-full items-center gap-3 border-b border-line font-bold md:hidden"
      :aria-expanded="open"
      aria-controls="doc-links"
      @click="open = !open"
    >
      <List class="text-brand" :size="19" aria-hidden="true" />
      <span class="truncate">{{ open ? 'На этой странице' : entries[active]?.[1] }}</span>
      <ChevronDown
        :size="18"
        class="ml-auto transition-transform"
        :class="{ 'rotate-180': open }"
        aria-hidden="true"
      />
    </button>
    <div
      id="doc-links"
      :class="{ 'max-md:hidden': !open }"
      class="max-h-[calc(100dvh-6rem)] overflow-y-auto overscroll-contain max-md:absolute max-md:inset-x-0 max-md:top-full max-md:rounded-b-2xl max-md:border max-md:border-line max-md:bg-panel max-md:p-4 max-md:shadow-lg"
    >
      <div class="relative ml-1 border-l border-line">
        <span
          aria-hidden="true"
          class="absolute -left-px top-0 h-11 w-0.5 rounded-full bg-brand transition-transform duration-200 md:h-10"
          :style="{ transform: 'translateY(' + active * 100 + '%)' }"
        />
        <a
          v-for="([id, name], index) in entries"
          :key="id"
          :href="'#' + id"
          :aria-current="index === active ? 'location' : undefined"
          class="flex h-11 items-center pl-4 text-muted hover:text-ink focus-visible:-outline-offset-2 aria-[current=location]:font-bold aria-[current=location]:text-brand md:h-10"
          @click="open = false"
          >{{ name }}</a
        >
      </div>
      <a :href="source" class="mt-4 ml-5 inline-flex items-center gap-1 text-accent hover:text-ink"
        >Исходники на GitHub <ArrowUpRight :size="16"
      /></a>
    </div>
  </nav>
</template>
