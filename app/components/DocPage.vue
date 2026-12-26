<script setup lang="ts">
import { ArrowLeft } from '@lucide/vue'
defineProps<{
  label: string
  title: string
  description: string
  sections: Record<string, string>
  source: string
}>()
</script>
<template>
  <div class="docs">
    <article class="wrap pb-24">
      <PageHeading :label="label" :title="title" :description="description" />
      <div
        class="md:grid md:grid-cols-[minmax(245px,26%)_minmax(0,1fr)] md:items-start md:gap-10 lg:gap-16"
      >
        <DocToc :sections="sections" :source="source" />
        <div class="body min-w-0 max-w-3xl">
          <section v-for="(name, id) in sections" :id="id" :key="id" class="max-md:scroll-mt-6">
            <h2>{{ name }}</h2>
            <slot :name="id" />
          </section>
          <NuxtLink class="inline-flex items-center gap-2" to="/"
            ><ArrowLeft :size="17" /> На главную</NuxtLink
          >
        </div>
      </div>
    </article>
  </div>
</template>
<style scoped>
.docs {
  background: radial-gradient(ellipse 75% 480px at 35% 0%, var(--wash), transparent);
}
section {
  border-top: 1px solid var(--color-line);
  padding: 30px 0 42px;
}
h2 {
  font-size: clamp(25px, 3vw, 34px);
  margin-bottom: 20px;
}
.body :deep(p),
.body :deep(li) {
  font-size: 17px;
  color: var(--ui-text);
  line-height: 1.75;
  margin-block: 12px;
}
.body :deep(strong) {
  color: var(--color-ink);
}
.body :deep(a) {
  color: var(--color-accent);
  font-weight: 650;
}
.body :deep(a:hover) {
  text-decoration: underline;
}
.body :deep(code) {
  font-size: 0.875em;
  color: var(--upload);
  overflow-wrap: anywhere;
}
.body :deep(pre) {
  border: 1px solid var(--color-line);
  border-radius: 16px;
  background: var(--color-panel);
  padding: 20px;
  margin-block: 18px;
  overflow: auto;
  line-height: 1.8;
}
.body :deep(ol) {
  list-style: decimal;
  padding-left: 1.4em;
}
</style>
