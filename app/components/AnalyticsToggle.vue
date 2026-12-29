<script setup lang="ts">
const { preference, enabled, temporary, save } = useAnalyticsPreference()
</script>

<template>
  <span v-if="preference !== null">
    <button
      class="font-semibold underline underline-offset-4 hover:text-brand"
      @click="save(enabled ? 'off' : 'on')"
    >
      {{ enabled ? 'Отключить аналитику' : 'Включить аналитику' }}
    </button>
    <span v-if="temporary" class="block text-sm" role="status">
      Браузер не сохранил выбор. Он действует до перезагрузки страницы.
    </span>
  </span>
</template>
