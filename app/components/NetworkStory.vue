<script setup lang="ts">
import { ArrowRight, Laptop, LockKeyhole, Router, Activity, Wifi, CircleCheck } from '@lucide/vue'
const steps = [
  {
    title: 'Укажите адрес роутера',
    text: 'Откройте OWHome в домашней сети. Введите локальный адрес или имя роутера. Порт и пользователя можно изменить в параметрах SSH.',
    icon: Wifi,
    label: 'Домашняя сеть',
    status: '192.168.1.1',
  },
  {
    title: 'Подтвердите подключение',
    text: 'Сверьте отпечаток ключа роутера и введите пароль в системном окне Mac. Для мониторинга достаточно прямого подключения по SSH.',
    icon: LockKeyhole,
    label: 'Соединение по SSH',
    status: 'Подключено',
  },
  {
    title: 'Следите за сетью',
    text: 'В обзоре появятся устройства, график трафика и состояние роутера. Пока окно открыто, показатели обновляются каждые 15 секунд.',
    icon: Activity,
    label: 'Обзор сети',
    status: 'Данные получены',
  },
]
const active = ref(0)
const list = ref<HTMLElement>()
function updateStep() {
  if (!list.value) return
  const middle = window.innerHeight * 0.43
  const index = Array.from(list.value.children).findIndex(
    (item) => item.getBoundingClientRect().bottom > middle,
  )
  active.value = index < 0 ? steps.length - 1 : index
}
onMounted(() => {
  updateStep()
  window.addEventListener('scroll', updateStep, { passive: true })
  window.addEventListener('resize', updateStep)
})
onUnmounted(() => {
  window.removeEventListener('scroll', updateStep)
  window.removeEventListener('resize', updateStep)
})
</script>
<template>
  <section id="how" class="wrap section">
    <p class="kicker">Как работает</p>
    <h2>От подключения <span class="shine">до обзора сети</span></h2>
    <div class="mt-10 grid items-start gap-8 md:grid-cols-2 md:gap-16">
      <div class="diagram surface" aria-hidden="true">
        <div class="flex items-center justify-between border-b border-line px-6 py-4">
          <span class="flex items-center gap-2 font-semibold"
            ><img width="23" height="23" alt="" :src="$config.app.baseURL + 'mark.svg'" /><Wordmark
          /></span>
          <span class="font-mono text-sm text-muted">0{{ active + 1 }} / 03</span>
        </div>
        <div class="flex items-center justify-center px-6 py-14 md:py-20">
          <div class="node"><Laptop :size="32" />Mac</div>
          <div class="wire"></div>
          <div class="hub">
            <component :is="steps[active]?.icon" :key="active" :size="29" />
          </div>
          <div class="wire"></div>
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
      </div>
      <div ref="list">
        <div
          v-for="(step, i) of steps"
          :key="step.title"
          class="step"
          :data-index="i"
          :class="{ active: i === active }"
        >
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
.wire {
  flex: 1;
  background: repeating-linear-gradient(90deg, var(--color-glow) 0 6px, transparent 6px 12px);
  height: 2px;
  animation: signal 1s linear infinite;
}
.hub {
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
.hub svg,
.status {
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
    width: 0;
    height: 2px;
    background: var(--color-accent);
    transition: width 0.5s;
  }
  .active:before {
    width: 100%;
  }
}
@keyframes signal {
  to {
    background-position: 24px;
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}
</style>
