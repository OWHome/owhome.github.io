<script setup lang="ts">
defineProps<{ subtitle: string }>()
</script>

<template>
  <div
    class="relative flex h-full w-full flex-col items-center overflow-hidden"
    style="
      background:
        radial-gradient(ellipse at 9% 74%, #cbd9b7, transparent 56%),
        radial-gradient(ellipse at 95% 78%, #b4ded6, transparent 54%), #f6f7f3;
      color: #1d281f;
      font-family: 'Manrope Variable';
    "
  >
    <svg width="1200" height="630" viewBox="0 0 1200 630" class="absolute left-0 top-0" fill="none">
      <defs>
        <linearGradient id="forest">
          <stop stop-color="#657d41" />
          <stop offset="1" stop-color="#197673" />
        </linearGradient>
      </defs>
      <g stroke="url(#forest)" stroke-width="1.3">
        <path
          v-for="i in 42"
          :key="i"
          :opacity="0.5 - i * 0.01"
          :d="`M-20 ${228 + i * 6} C205 ${492 - i * 4} 385 ${312 + i} 605 ${358 + i * 3} S960 ${463 + i * 4} 1220 ${195 + i * 5}`"
        />
        <path
          v-for="i in 27"
          :key="'b' + i"
          :opacity="0.23 - i * 0.006"
          :d="`M-20 ${376 + i * 6} C170 ${226 + i * 6} 410 ${455 - i} 620 356 S1020 ${460 + i * 2} 1220 ${369 - i * 4}`"
        />
      </g>
    </svg>
    <div
      class="relative flex items-center"
      style="font-size: 50px; font-weight: 600; letter-spacing: -2.5px; margin-top: 44px"
    >
      <img src="/mark.svg" width="72" height="72" style="margin-right: 18px" />
      <span>OW</span><span style="color: #506831; font-weight: 800">Home</span>
    </div>
    <div
      class="relative flex"
      style="
        font-size: 74px;
        line-height: 1.16;
        font-weight: 800;
        letter-spacing: -4px;
        margin-top: 30px;
      "
    >
      <span>Домашняя сеть</span
      ><span
        style="
          margin-left: 15px;
          background-image: linear-gradient(110deg, #506831, #197673);
          background-clip: text;
          color: transparent;
        "
        >в одном окне</span
      >
    </div>
    <div
      class="relative"
      style="font-size: 32px; font-weight: 600; color: #52614f; margin-top: 14px; letter-spacing: -1px"
    >
      {{ subtitle }}
    </div>
    <div
      class="absolute flex flex-col overflow-hidden"
      style="
        left: 70px;
        top: 344px;
        width: 1060px;
        border-radius: 22px;
        background: #eef1e8;
        box-shadow:
          0 0 0 5px #ffffff66,
          0 12px 52px #192d242b;
      "
    >
      <div
        class="flex items-center justify-center"
        style="height: 42px; font-size: 15px; font-weight: 800; border-bottom: 1px solid #dfe4d9"
      >
        <div class="absolute flex items-center" style="left: 20px; gap: 8px">
          <div
            v-for="color in ['#ff6159', '#ffbd44', '#29c840']"
            :key="color"
            class="rounded-full"
            :style="{ width: '12px', height: '12px', backgroundColor: color }"
          />
        </div>
        OWHome
      </div>
      <img src="/overview-light.webp" width="1060" height="698" />
    </div>
  </div>
</template>
