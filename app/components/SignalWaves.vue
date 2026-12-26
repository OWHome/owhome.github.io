<script setup lang="ts">
import { animate, inView, scroll } from 'motion'

const waves = useTemplateRef('waves')
const layers = [
  {
    count: 38,
    path: (i: number) =>
      `M-30 ${175 + 6 * i} C240 ${400 - 3 * i} 440 ${339 + i} 740 ${294 + 3 * i} S1200 ${350 + 7 * i} 1470 ${115 + 5 * i}`,
    opacity: (i: number) => 0.46 - i * 0.009,
  },
  {
    count: 28,
    path: (i: number) =>
      `M-30 ${355 + 4 * i} C260 ${170 + 8 * i} 455 ${441 - i} 760 ${320 + 2 * i} S1185 ${405 + 4 * i} 1470 ${245 - 5 * i}`,
    opacity: (i: number) => 0.3 - i * 0.008,
  },
]

useLandingMotion(waves, (root) => {
  root.querySelectorAll('.layer').forEach((layer, i) => {
    scroll(
      animate(
        layer,
        { transform: ['translateY(0px)', `translateY(${i ? -90 : 140}px)`] },
        { ease: 'linear' },
      ),
      { target: root, offset: ['start 25%', 'end start'] },
    )
  })
  inView(root, () => {
    const pulses = Array.from(root.querySelectorAll('.pulse'), (path, i) =>
      animate(
        path,
        { strokeDashoffset: i % 2 ? [-1700, 100] : [100, -1700] },
        {
          duration: 4.5 + i * 0.6,
          delay: i * 0.38,
          repeat: Infinity,
          ease: 'linear',
        },
      ),
    )
    return () => pulses.forEach((pulse) => pulse.cancel())
  })
})
</script>
<template>
  <div ref="waves" class="waves" aria-hidden="true">
    <svg viewBox="0 0 1440 620" preserveAspectRatio="none" fill="none">
      <defs>
        <linearGradient id="forest">
          <stop stop-color="var(--brand)" />
          <stop offset=".48" stop-color="var(--brand)" stop-opacity=".45" />
          <stop offset="1" stop-color="var(--upload)" />
        </linearGradient>
      </defs>
      <g
        v-for="(layer, index) in layers"
        :key="index"
        class="layer"
        stroke="url(#forest)"
        stroke-width=".85"
      >
        <path v-for="i in layer.count" :key="i" :opacity="layer.opacity(i)" :d="layer.path(i)" />
        <path
          v-for="i in [4, 21]"
          :key="'pulse' + i"
          class="pulse"
          :d="layer.path(i)"
          stroke-width="2"
          stroke-linecap="round"
          stroke-dasharray="65 1735"
          stroke-dashoffset="100"
          opacity=".7"
        />
      </g>
    </svg>
  </div>
</template>
<style scoped>
.waves {
  position: absolute;
  inset: clamp(115px, 10vw, 155px) 0 auto;
  height: clamp(550px, 43vw, 675px);
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(
      ellipse 52% 43% at 15% 54%,
      color-mix(in srgb, var(--brand) 21%, transparent),
      transparent
    ),
    radial-gradient(
      ellipse 54% 46% at 88% 55%,
      color-mix(in srgb, var(--upload) 17%, transparent),
      transparent
    );
}
.waves svg {
  width: 100%;
  height: 100%;
}
@media (width<768px) {
  .waves {
    top: 165px;
    height: 440px;
  }
}
</style>
