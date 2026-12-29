<script setup lang="ts">
import { scroll } from 'motion'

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

// Sample the actual SVG once, in viewBox coordinates. Interpolate only the
// transform and opacity of a short dash, never the stroke of the full path.
function pulseFrames(path: SVGPathElement) {
  const length = path.getTotalLength()
  const frames: Keyframe[] = []
  const tint: Keyframe[] = []
  for (let distance = 0; distance < length + 24; distance += 24) {
    const d = Math.min(distance, length)
    const point = path.getPointAtLength(d)
    const a = path.getPointAtLength(Math.max(0, d - 16))
    const b = path.getPointAtLength(Math.min(length, d + 16))
    const angle = Math.atan2(b.y - a.y, b.x - a.x)
    const x = (point.x + 30) / 1500
    const mix = Math.max(0, (x - 0.48) / 0.52)
    const alpha = x < 0.48 ? 1 - (0.55 * x) / 0.48 : 0.45 + 0.55 * mix
    // Original 65-unit dash, 1800-unit cycle, starting at offset 100.
    const offset = (d + 67.5) / 1800
    frames.push({
      offset,
      transform: `translate(${point.x}px, ${point.y}px) rotate(${angle}rad)`,
      opacity: alpha * 0.7,
    })
    tint.push({ offset, opacity: mix })
  }
  return { frames, tint }
}

const pulses: Animation[] = []
useLandingMotion(waves, (root) => {
  const groups = root.querySelectorAll<HTMLElement>('.layer')
  if (!pulses.length) {
    groups.forEach((group, layer) => {
      const paths = group.querySelectorAll('path')
      group.querySelectorAll<HTMLElement>('.pulse').forEach((pulse, index) => {
        const { frames, tint } = pulseFrames(paths[index ? 20 : 3]!)
        const i = layer * 2 + index
        const options: KeyframeAnimationOptions = {
          duration: 4500 + i * 600,
          delay: i * 380,
          direction: index ? 'reverse' : 'normal',
        }
        // Keep the dash offscreen between the end and the next pass.
        pulses.push(
          pulse.animate(
            [
              { opacity: 0, transform: 'translate(-80px,0)' },
              ...frames,
              { opacity: 0, transform: 'translate(1540px,0)' },
            ],
            options,
          ),
          pulse.firstElementChild!.animate(tint, options),
        )
      })
    })
  }

  // Let each signal finish at the edge. Leave the compositor idle between
  // passes, and respond immediately if the visitor starts interacting again.
  const last = pulses.at(-1)!
  let timer: ReturnType<typeof setTimeout>
  function play() {
    clearTimeout(timer)
    pulses.forEach((pulse) => pulse.play())
  }
  function wake() {
    if (last.playState === 'finished') play()
  }
  last.onfinish = () => {
    timer = setTimeout(play, 24000)
  }
  if (last.playState === 'paused') {
    pulses.forEach((pulse) => {
      if (pulse.playState === 'paused') pulse.play()
    })
  } else wake()
  const controller = new AbortController()
  for (const event of ['scroll', 'pointerdown', 'keydown']) {
    window.addEventListener(event, wake, { passive: true, signal: controller.signal })
  }

  const resize = new ResizeObserver(([entry]) => {
    if (!entry) return
    const { width, height } = entry.contentRect
    groups.forEach((group) => {
      group.style.setProperty('--scale', `scale(${width / 1440}, ${height / 620})`)
    })
  })
  resize.observe(root)
  const stop = scroll(
    (progress) => {
      groups.forEach((group, i) => {
        group.style.transform = `translateY(${progress * (i ? -90 : 140)}px)`
      })
    },
    { target: root, offset: ['start 25%', 'end start'] },
  )
  return () => {
    stop()
    resize.disconnect()
    controller.abort()
    last.onfinish = null
    clearTimeout(timer)
    pulses.forEach((pulse) => {
      if (pulse.playState === 'running') pulse.pause()
    })
  }
})
onUnmounted(() => pulses.forEach((pulse) => pulse.cancel()))
</script>
<template>
  <div ref="waves" class="waves" aria-hidden="true">
    <div v-for="(layer, index) in layers" :key="index" class="layer">
      <svg viewBox="0 0 1440 620" preserveAspectRatio="none" fill="none">
        <defs v-if="!index">
          <linearGradient id="forest">
            <stop stop-color="var(--brand)" />
            <stop offset=".48" stop-color="var(--brand)" stop-opacity=".45" />
            <stop offset="1" stop-color="var(--upload)" />
          </linearGradient>
        </defs>
        <g stroke="url(#forest)" stroke-width=".85">
          <path v-for="i in layer.count" :key="i" :opacity="layer.opacity(i)" :d="layer.path(i)" />
        </g>
      </svg>
      <div class="tracks">
        <span v-for="i in 2" :key="i" class="pulse"><i /></span>
      </div>
    </div>
  </div>
</template>
<style scoped>
.layer,
.tracks {
  position: absolute;
  inset: 0;
}
.tracks {
  transform: var(--scale, scale(0));
  transform-origin: top left;
}
.pulse,
.pulse i {
  position: absolute;
  width: 65px;
  height: 2px;
  border-radius: 2px;
}
.pulse {
  left: -32.5px;
  top: -1px;
  background: var(--brand);
  opacity: 0;
}
.pulse i {
  inset: 0;
  background: var(--upload);
}
@media (prefers-reduced-motion: reduce) {
  .layer {
    transform: none !important;
  }
  .tracks {
    display: none;
  }
}
.waves {
  overflow: clip;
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
    overflow: clip;
    top: 165px;
    height: 440px;
  }
}
</style>
