<script setup lang="ts">
import { repo } from '~/content'
</script>

<template>
  <a :href="repo" aria-label="Репозиторий OWHome на GitHub" title="GitHub" class="header-action">
    <GitHubIcon />
  </a>
</template>
