<script setup lang="ts">
import { ArrowRight, Laptop, LockKeyhole, Router, Activity, Wifi, CircleCheck } from '@lucide/vue'
import { scroll } from 'motion'

const steps = [
  {
    title: 'Укажите адрес роутера',
    text: 'Откройте OWHome в домашней сети. Введите локальный адрес или имя роутера. Порт и пользователя можно изменить в параметрах SSH',
    icon: Wifi,
    label: 'Домашняя сеть',
    status: '192.168.1.1',
  },
  {
    title: 'Подтвердите подключение',
    text: 'Сверьте отпечаток ключа роутера и введите пароль в системном окне. Для мониторинга достаточно прямого подключения по SSH',
    icon: LockKeyhole,
    label: 'Соединение по SSH',
    status: 'Подключено',
  },
  {
    title: 'Следите за сетью',
    text: 'В обзоре появятся устройства, график трафика и состояние роутера. Пока окно открыто, показатели обновляются каждые 15 секунд',
    icon: Activity,
    label: 'Обзор сети',
    status: 'Данные получены',
  },
]
const active = ref(0)
const list = useTemplateRef('list')
const diagram = useTemplateRef('diagram')
const offset = ['start 60%', 'end 40%'] as const

const story = useTemplateRef('story')
// The status remains meaningful with reduced motion. Update it and the
// progress bar from the same measurements, only while the section is visible.
useLandingMotion(
  story,
  () => {
    const bar = diagram.value!.querySelector<HTMLElement>('.progress')!
    return scroll(
      (progress) => {
        active.value = Math.min(steps.length - 1, Math.floor(progress * steps.length))
        bar.style.transform = `scaleX(${progress})`
      },
      { target: list.value!, offset: [...offset] },
    )
  },
  'all',
)

useLandingMotion(diagram, (el) => {
  el.classList.add('playing')
  return () => el.classList.remove('playing')
})
</script>
<template>
  <section ref="story" id="how" class="wrap section">
    <p class="kicker">Как работает</p>
    <h2>От подключения <span class="shine">до обзора сети</span></h2>
    <div class="mt-10 grid items-start gap-8 md:grid-cols-2 md:gap-16">
      <div ref="diagram" class="diagram surface" aria-hidden="true">
        <div class="flex items-center justify-between border-b border-line px-6 py-4">
          <span class="flex items-center gap-2 font-semibold"
            ><img width="23" height="23" alt="" :src="$config.app.baseURL + 'mark.svg'" /><Wordmark
          /></span>
          <span class="font-mono text-sm text-muted">0{{ active + 1 }} / 03</span>
        </div>
        <div class="network flex items-center justify-center px-6 py-14 md:py-20">
          <div class="node"><Laptop :size="32" />OWHome</div>
          <div class="wire"><div class="packet"></div></div>
          <div class="hub">
            <div class="ring"></div>
            <component :is="steps[active]?.icon" :key="active" :size="29" />
          </div>
          <div class="wire"><div class="packet"></div></div>
          <div class="node"><Router :size="32" />OpenWrt</div>
        </div>
        <div
          :key="active"
          class="status flex flex-wrap items-center justify-between gap-2 border-t border-line px-6 py-4 text-sm"
        >
          <strong>{{ steps[active]?.label }}</strong>
          <span class="flex items-center gap-2 text-signal"
            ><CircleCheck :size="16" />{{ steps[active]?.status }}</span
          >
        </div>
        <div class="progress h-0.5 origin-left bg-glow"></div>
      </div>
      <div ref="list">
        <div v-for="(step, i) of steps" :key="step.title" class="step" :class="{ active: i === active }">
          <span class="font-mono text-accent">0{{ i + 1 }}</span>
          <div>
            <h3>{{ step.title }}</h3>
            <p class="mt-4 leading-relaxed text-muted">{{ step.text }}</p>
            <NuxtLink
              v-if="i === 2"
              class="mt-5 inline-flex items-center gap-2 text-accent hover:text-ink"
              to="/guide"
              >Читать инструкцию <ArrowRight :size="17"
            /></NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
<style scoped>
.diagram {
  background: linear-gradient(135deg, var(--color-illustration), var(--color-canopy), var(--color-moss));
  color: white;
  --color-muted: var(--color-glow);
  --color-line: #ffffff24;
  --color-signal: var(--color-glow);
  overflow: hidden;
}
.node {
  display: grid;
  justify-items: center;
  gap: 7px;
  font-size: 13px;
  width: 62px;
}
.network {
  background: radial-gradient(circle, #ffffff20 1px, transparent 1px) center / 16px 16px;
}
.wire {
  flex: 1;
  overflow: hidden;
  background: linear-gradient(#ffffff45, #ffffff45) center / 100% 1px no-repeat;
}
@keyframes packet {
  from {
    transform: translateX(-100%);
  }
  to {
    transform: translateX(100%);
  }
}
@keyframes ring {
  from {
    transform: scale(1);
    opacity: 0.55;
  }
  to {
    transform: scale(1.95);
    opacity: 0;
  }
}
.playing .packet {
  animation: packet 2.4s linear infinite;
}
.playing .hub + .wire .packet {
  animation-delay: 1.2s;
}
.playing .ring {
  animation: ring 1.2s ease-out infinite;
}
.packet {
  height: 12px;
  background:
    radial-gradient(circle at 75% 50%, white 2px, transparent 3px),
    radial-gradient(ellipse 32% 15% at 50% 50%, var(--color-glow), transparent),
    radial-gradient(circle at 75% 50%, var(--color-glow), transparent 7px);
}
.ring {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  border: 1px solid var(--color-glow);
}
@media (prefers-reduced-motion: reduce), (scripting: none) {
  .packet,
  .ring,
  .progress {
    display: none;
  }
}
.hub {
  position: relative;
  display: grid;
  place-items: center;
  width: 60px;
  height: 60px;
  border-radius: 20px;
  background: var(--color-glow);
  color: var(--color-illustration);
  box-shadow:
    0 0 0 10px #ffffff14,
    0 0 0 23px #ffffff0a,
    0 0 50px color-mix(in srgb, var(--color-glow) 44%, transparent);
}
.playing .hub svg,
.playing .status {
  animation: appear 0.38s ease-out;
}
.step {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 24px;
  padding: 40px 0;
  border-top: 1px solid var(--color-line);
}
@media (width>=768px) and (height>=500px) {
  .diagram {
    position: sticky;
    top: calc(50vh - 170px);
  }
  .step {
    padding: 55px 0;
  }
  .step:before {
    content: '';
    position: absolute;
    top: -1px;
    width: 100%;
    transform: scaleX(0);
    transform-origin: left;
    height: 2px;
    background: var(--color-accent);
    transition: transform 0.5s;
  }
  .active:before {
    transform: scaleX(1);
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
</style>
