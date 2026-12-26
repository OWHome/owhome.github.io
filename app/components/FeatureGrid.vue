<script setup lang="ts">
import { Activity, ArrowUpRight, Blocks, Laptop, Smartphone, Tv, Wifi } from '@lucide/vue'

import { animate, inView, stagger } from 'motion'

const devices = [
  { icon: Laptop, name: 'MacBook Pro', connection: '5 ГГц' },
  { icon: Smartphone, name: 'iPhone', connection: '2,4 ГГц' },
  { icon: Tv, name: 'Apple TV', connection: 'LAN' },
]
const diagnostics = [
  ['Шлюз', '2 мс'],
  ['Интернет', '18 мс'],
  ['DNS', '24 мс'],
]

const grid = useTemplateRef('features')
useLandingMotion(grid, () => {
  const ease = [0.2, 0.75, 0.2, 1] as const
  inView('article', (card) => {
    animate(
      card,
      { opacity: [0, 1], y: [36, 0] },
      {
        duration: 0.6,
        ease,
      },
    )
  })
  inView('.devices', (group) => {
    animate(
      group.children,
      { scale: [0.82, 1], opacity: [0, 1], y: [14, 0] },
      {
        type: 'spring',
        stiffness: 260,
        damping: 19,
        delay: stagger(0.09),
      },
    )
  })
  inView('.bars', (chart) => {
    animate(
      chart.children,
      { scaleY: [0.04, 1] },
      {
        duration: 0.56,
        delay: stagger(0.018),
        ease,
      },
    )
  })
  inView('.bands', (bands) => {
    animate(
      bands.querySelectorAll('.level'),
      { scaleX: [0, 1] },
      {
        duration: 0.8,
        delay: stagger(0.12),
        ease,
      },
    )
  })
  inView('.diagnostics', (table) => {
    animate(
      table.children,
      { x: [-12, 0], opacity: [0, 1] },
      {
        duration: 0.45,
        delay: stagger(0.1),
        ease,
      },
    )
  })
})
</script>
<template>
  <section id="features" ref="features" class="border-y border-line bg-panel/40">
    <div class="wrap section">
      <p class="kicker">Возможности</p>
      <div class="flex flex-wrap items-end justify-between gap-5">
        <h2>Что происходит в сети?</h2>
        <NuxtLink
          to="/features"
          class="inline-flex items-center gap-1 font-semibold text-brand hover:text-ink"
          >Все возможности <ArrowUpRight :size="18"
        /></NuxtLink>
      </div>
      <div class="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
        <article class="surface lg:col-span-3">
          <h3>Кто подключён</h3>
          <p>
            Найдите устройство по имени, IP или MAC. Дайте ему понятное имя, чтобы узнать в следующий
            раз.
          </p>
          <div class="devices grid grid-cols-3 gap-2">
            <div v-for="d in devices" :key="d.name" class="mini">
              <component :is="d.icon" class="mb-3 text-accent" />
              <strong>{{ d.name }}</strong><span>{{ d.connection }}</span>
            </div>
          </div>
        </article>
        <article class="surface lg:col-span-3">
          <h3>Куда уходит трафик</h3>
          <p>
            Смотрите скорость загрузки и отдачи. Включите учёт на роутере, чтобы сравнить расход
            устройств за сутки и месяц.
          </p>
          <div class="bars flex h-24 items-end gap-[1%]" aria-hidden="true">
            <i
              v-for="(v, i) in [
                36, 29, 44, 75, 56, 39, 43, 33, 23, 55, 80, 74, 60, 46, 54, 76, 90, 100, 92, 76, 58, 66,
                79, 43, 34, 32, 28, 47, 51, 69, 60, 73, 82, 63, 38, 45,
              ]"
              :key="i"
              :style="{ height: v + '%' }"
            ></i>
          </div>
        </article>
        <article class="surface lg:col-span-2">
          <Wifi class="mb-5 text-accent" />
          <h3>Сигнал Wi-Fi</h3>
          <p>Сравните сигнал и загрузку каналов по данным драйвера роутера.</p>
          <div class="bands">
            <div
              v-for="([band, db], i) of [
                ['5 ГГц', '−42 дБм'],
                ['2,4 ГГц', '−68 дБм'],
              ]"
              :key="band"
              class="mt-4"
            >
              <div class="mb-2 flex justify-between text-sm">
                <span>{{ band }}</span><span class="text-muted">{{ db }}</span>
              </div>
              <div class="h-1.5 rounded-full bg-raised">
                <div
                  class="level h-full origin-left rounded-full"
                  :class="i ? 'w-3/5 bg-upload' : 'w-5/6 bg-brand'"
                ></div>
              </div>
            </div>
          </div>
        </article>
        <article class="surface lg:col-span-2">
          <Activity class="mb-5 text-signal" />
          <h3>Диагностика</h3>
          <p>Проверьте, где возникает задержка, от домашнего шлюза до ответа DNS.</p>
          <div class="diagnostics">
            <div
              v-for="[name, value] in diagnostics"
              :key="name"
              class="mt-3 flex items-center justify-between text-sm"
            >
              <span>{{ name }}</span><span class="font-mono text-signal">{{ value }}</span>
            </div>
          </div>
        </article>
        <article class="surface lg:col-span-2">
          <Blocks class="mb-5 text-brand" />
          <h3>Расширения</h3>
          <p>Включите фильтр рекламы, настройте уведомления в Telegram или откройте панель с iPhone.</p>
          <NuxtLink
            class="inline-flex items-center gap-1 font-semibold text-accent hover:text-ink"
            to="/modules"
            >Обзор расширений <ArrowUpRight :size="18"
          /></NuxtLink>
        </article>
      </div>
    </div>
  </section>
</template>
<style scoped>
article {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: clamp(20px, 2.4vw, 36px);
}
article > div {
  width: 100%;
}
article p {
  color: var(--color-muted);
  line-height: 1.6;
  margin: 14px 0 auto;
  padding-bottom: 24px;
}
.mini {
  display: grid;
  justify-items: center;
  gap: 4px;
  padding: 17px 0;
  background: var(--ui-bg-muted);
  border-radius: 14px;
  font-size: clamp(10px, 1.3vw, 14px);
}
.mini span {
  color: var(--color-muted);
  font-size: 12px;
}
.bars i {
  flex: 1;
  background: linear-gradient(var(--brand), var(--wash));
  border-radius: 8px;
  transform-origin: bottom;
}
</style>
