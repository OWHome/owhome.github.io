<script setup lang="ts">
import {
  Activity,
  Blocks,
  BookOpen,
  CodeXml,
  Gauge,
  Laptop,
  RefreshCw,
  Route,
  Send,
  ShieldBan,
  Smartphone,
} from '@lucide/vue'

const props = defineProps<{ section: string; heading: string; light: boolean }>()
const icons = {
  features: Activity,
  modules: Blocks,
  guide: BookOpen,
  compatibility: Laptop,
  developers: CodeXml,
  updates: RefreshCw,
  adblock: ShieldBan,
  sqm: Gauge,
  telegram: Send,
  mobile: Smartphone,
  'smart-routing': Route,
}
const icon = icons[props.section as keyof typeof icons]
const ink = props.light ? '#192d24' : '#f6f9ee'
const accent = props.light ? '#506831' : '#c9ed97'
const background = props.light
  ? 'radial-gradient(ellipse at 10% 27%, #d2e4b7, transparent 53%), radial-gradient(ellipse at 90% 36%, #b7e5dc, transparent 53%), #f6f7f3'
  : 'radial-gradient(ellipse at 20% 28%, #395634, transparent 57%), radial-gradient(ellipse at 93% 32%, #11514e, transparent 56%), #0b1c19'
</script>
<template>
  <div
    class="relative flex h-full w-full flex-col items-center justify-center"
    :style="{ background, color: ink, fontFamily: 'Manrope Variable' }"
  >
    <svg
      width="1200"
      height="630"
      viewBox="0 0 1200 630"
      style="position: absolute; top: 0; left: 0"
      fill="none"
    >
      <defs>
        <linearGradient id="wave">
          <stop :stop-color="accent" />
          <stop offset="0.5" :stop-color="accent" stop-opacity="0.32" />
          <stop offset="1" :stop-color="light ? '#197673' : '#76ebd5'" />
        </linearGradient>
      </defs>
      <g stroke="url(#wave)" stroke-width="1.5">
        <path
          v-for="i in 36"
          :key="i"
          :opacity="0.68 - i * 0.015"
          :d="`M-20 ${70 + i * 9} C 190 ${400 + i * 3}, 290 ${125 + i * 4}, 600 ${205 + i} S 980 ${405 + i * 4}, 1220 ${62 + i * 8}`"
        />
        <path
          v-for="i in 26"
          :key="'b' + i"
          :opacity="0.41 - i * 0.012"
          :d="`M-20 ${276 + i * 7} C 200 ${-25 + i * 9}, 410 ${257 + i * 2}, 600 210 S 969 ${70 + i * 4}, 1220 ${245 + i * 8}`"
        />
      </g>
    </svg>
    <div
      class="relative flex items-center justify-center"
      style="
        z-index: 1;
        width: 186px;
        height: 186px;
        border-radius: 54px;
        background: linear-gradient(145deg, #819c52, #465f33 62%, #2e492f);
        box-shadow:
          0 20px 55px #041e1940,
          inset 0 3px 4px #efffd77a,
          inset 0 -4px 6px #081c1570;
      "
    >
      <component :is="icon" v-if="icon" :size="112" color="#ffffff" :stroke-width="1.65" />
      <svg v-else width="177" height="177" viewBox="0 0 40 40" fill="none" stroke="#fff">
        <path d="M8 16 20 7l12 9v14H8z" stroke-width="2.6" stroke-linejoin="round" />
        <path d="M14 20q6-5 12 0m-9 3.5q3-2.5 6 0" stroke-width="2.4" stroke-linecap="round" />
      </svg>
    </div>
    <div
      class="relative"
      :style="{
        fontSize: heading.length > 18 ? '76px' : '94px',
        fontWeight: 800,
        letterSpacing: '-4px',
        lineHeight: 1.2,
        marginTop: '38px',
      }"
    >
      {{ heading }}
    </div>
    <div class="flex" style="font-size: 53px; font-weight: 600; letter-spacing: -2px; margin-top: 22px">
      <span>OW</span><span :style="{ color: accent, fontWeight: 800 }">Home</span>
    </div>
  </div>
</template>
