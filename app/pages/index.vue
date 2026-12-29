<script setup lang="ts">
import { ArrowDown, Plus, ArrowUpRight, CodeXml, ShieldCheck } from '@lucide/vue'
import { animate, inView, scroll, stagger } from 'motion'
import { trackGoal } from '~/siteGoals'
import { faq, repo } from '~/content'
import { useSiteSeo } from '~/seo'

useSiteSeo(
  'OWHome — мониторинг домашней сети OpenWrt',
  'OWHome подключается к роутеру по SSH. Следите за устройствами и трафиком, проверяйте Wi-Fi и находите причины сбоев. Расширения добавляют фильтр рекламы и уведомления',
  'Домашняя сеть в одном окне',
)
const { download } = useDownloadPlatform()
const sections = [
  ['#how', 'Как работает'],
  ['#features', 'Возможности'],
  ['#faq', 'Частые вопросы'],
] as const

const landing = useTemplateRef('landing')
useLandingMotion(landing, () => {
  const ease = [0.2, 0.75, 0.2, 1] as const
  animate('.intro .shine', { backgroundPosition: ['100% 50%', '0% 50%'] }, { duration: 1.6, ease })
  inView('h2, #how .step', (el) => {
    animate(el, { opacity: [0, 1], y: [24, 0] }, { duration: 0.65, ease })
  })
  inView(
    '#faq',
    (el) => {
      animate(
        el.querySelectorAll('details'),
        { opacity: [0, 1], y: [16, 0] },
        {
          duration: 0.5,
          delay: stagger(0.065),
          ease,
        },
      )
    },
    { amount: 0.12 },
  )
})

useLandingMotion(
  landing,
  (root) => {
    // Use the untransformed intro as the scroll reference, keeping the iframe interactive.
    const target = root.querySelector<HTMLElement>('.intro')!
    scroll(
      animate(
        '#overview',
        {
          transform: [
            'perspective(1600px) rotateX(8deg) scale(0.96)',
            'perspective(1600px) rotateX(0deg) scale(1)',
          ],
        },
        { ease: 'linear' },
      ),
      { target, offset: ['start 80px', 'end 140px'] },
    )
  },
  '(min-width: 900px)',
)
</script>
<template>
  <div ref="landing">
    <SignalWaves />
    <section class="intro text-center">
      <h1>Домашняя сеть <span class="shine">в одном окне</span></h1>
      <p>
        Следите за трафиком, устройствами и состоянием Wi-Fi.<br class="hidden sm:block" />
        OWHome подключается к роутеру OpenWrt по SSH без облака
      </p>
      <div class="actions flex flex-wrap justify-center gap-3 sm:gap-4">
        <AppLink />
        <a class="pill" href="#how">Как работает <ArrowDown :size="18" /></a>
      </div>
      <div class="mt-3 text-sm text-muted">{{ download.note }}</div>
      <ul class="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-semibold text-ink">
        <li class="flex items-center gap-2">
          <ShieldCheck class="text-brand" :size="18" aria-hidden="true" /> Мы не собираем данные вашей
          сети
        </li>
        <li>
          <a :href="repo" class="flex items-center gap-2 hover:text-brand hover:underline">
            <CodeXml class="text-brand" :size="18" aria-hidden="true" /> Открытый исходный код
          </a>
        </li>
      </ul>
    </section>
    <NetworkPreview />
    <nav
      aria-label="На этой странице"
      class="wrap relative mt-7 flex flex-col items-center justify-center gap-x-8 text-sm font-semibold text-muted sm:flex-row"
    >
      <a
        v-for="[hash, label] in sections"
        :key="hash"
        :href="hash"
        class="flex items-center gap-1.5 py-3 hover:text-brand focus-visible:text-brand"
      >
        {{ label }} <ArrowDown :size="15" aria-hidden="true" />
      </a>
    </nav>
    <NetworkStory />
    <FeatureGrid />
    <section id="faq" class="wrap section grid items-start gap-9 md:grid-cols-[2fr_3fr]">
      <div>
        <p class="kicker">Поддержка</p>
        <h2>Частые вопросы</h2>
        <NuxtLink class="inline-flex items-center gap-2 text-accent mt-6 hover:text-ink" to="/guide"
          >Инструкция по подключению <ArrowUpRight :size="18"
        /></NuxtLink>
      </div>
      <div class="border-t border-line">
        <details
          v-for="{ question, answer } in faq"
          :key="question"
          class="group border-b border-line"
          name="faq"
          @toggle="
            ($event.currentTarget as HTMLDetailsElement).open && trackGoal('faq_open', { question })
          "
        >
          <summary
            class="flex items-center justify-between gap-5 py-6 text-lg font-bold tracking-tight hover:text-accent"
          >
            {{ question
            }}<Plus
              class="text-accent transition-transform duration-300 group-open:rotate-45"
              :size="22"
            />
          </summary>
          <div class="overflow-hidden">
            <p class="pb-6 leading-relaxed text-muted">{{ answer }}</p>
          </div>
        </details>
      </div>
    </section>
    <section class="closing section text-center">
      <h2>Подключите <span class="shine">свой роутер</span></h2>
      <AppLink class="mt-8" />
      <p class="mt-4 text-sm text-muted">{{ download.note }}</p>
    </section>
  </div>
</template>
<style scoped>
.intro {
  padding: clamp(56px, 5vw, 84px) 15px clamp(30px, 3vw, 48px);
}
h1 {
  font-size: clamp(42px, 5.55vw, 86px);
  letter-spacing: -0.06em;
  line-height: 1.13;
}
.intro .shine {
  background-size: 205% 100%;
  background-image: linear-gradient(
    110deg,
    var(--brand) 10%,
    var(--upload) 48%,
    var(--brand) 76%,
    var(--upload)
  );
}
@media (min-width: 900px) and (prefers-reduced-motion: no-preference) and (scripting: enabled) {
  #overview {
    transform-origin: center top;
    transform: perspective(1600px) rotateX(8deg) scale(0.96);
  }
}
.intro p {
  font-size: clamp(17px, 1.42vw, 21px);
  line-height: 1.52;
  color: var(--ui-text-muted);
  letter-spacing: -0.015em;
  margin: 21px auto 28px;
}
.closing {
  background: radial-gradient(ellipse at 50% 100%, var(--wash), transparent 71%);
}
summary::-webkit-details-marker {
  display: none;
}
@media (prefers-reduced-motion: no-preference) {
  details::details-content {
    display: grid;
    grid-template-rows: 0fr;
    opacity: 0;
    transition:
      grid-template-rows 300ms cubic-bezier(0.22, 0.75, 0.25, 1),
      opacity 180ms ease-out,
      content-visibility 300ms allow-discrete;
  }
  details[open]::details-content {
    grid-template-rows: 1fr;
    opacity: 1;
  }
}
@media (width<768px) {
  h1 {
    font-size: clamp(36px, 9.7vw, 60px);
  }
  h1 span {
    display: block;
  }
  .intro {
    padding-block: 46px;
  }
  .intro p {
    font-size: 16px;
    max-width: 460px;
    margin: 17px auto 25px;
    text-wrap: balance;
  }
}
@media (width<400px) {
  .actions {
    gap: 7px;
  }
  .actions .pill {
    font-size: 13px;
    padding: 0 11px;
  }
}
@media (width<355px) {
  .actions .lucide {
    display: none;
  }
}
</style>
