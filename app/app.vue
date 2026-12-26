<script setup lang="ts">
import { Menu, Moon, Sun, X } from '@lucide/vue'
import { useRelease } from './content'

const { download } = useRelease()
const menuOpen = ref(false)
const route = useRoute()
const theme = useCookie<'light' | 'dark'>('owh-theme', {
  default: () => 'light',
  maxAge: 60 * 60 * 24 * 365,
  sameSite: 'lax',
})
const isDark = computed(() => theme.value === 'dark')
provide('isDark', isDark)
useHead(() => ({ htmlAttrs: { class: isDark.value ? 'dark' : 'light' } }))
useSeoMeta({ themeColor: () => (isDark.value ? '#171a17' : '#f6f7f3') })
const links = [
  ['/features', 'Возможности'],
  ['/modules', 'Расширения'],
  ['/compatibility', 'Совместимость'],
  ['/guide', 'Документация'],
] as const
</script>
<template>
  <div id="top" class="relative isolate" @keydown.esc="menuOpen = false">
    <a class="sr-only focus:not-sr-only" href="#main">К содержанию</a>
    <header class="wrap relative z-10 flex items-center justify-between border-b border-line">
      <Brand @click="menuOpen = false" />
      <div id="site-menu" class="menu" :class="{ open: menuOpen }">
        <nav aria-label="Страницы сайта">
          <NuxtLink
            v-for="[to, name] in links"
            :key="to"
            :to="to"
            :class="{ sectionActive: route.path.startsWith(to + '/') }"
            @click="menuOpen = false"
          >
            {{ name }}
          </NuxtLink>
        </nav>
        <div class="mt-2 flex items-center justify-between border-t border-line pt-2 lg:hidden">
          <GitHubLink />
          <a
            :href="download"
            class="pill primary menu-download"
            aria-label="Скачать для Mac"
            title="Скачать для Mac"
          >
            <AppleIcon /> Скачать
          </a>
        </div>
      </div>
      <div class="ml-auto flex items-center gap-2 lg:ml-0">
        <GitHubLink class="hidden lg:grid" />
        <button
          class="header-action"
          aria-label="Тёмная тема"
          :aria-pressed="isDark"
          @click="theme = isDark ? 'light' : 'dark'"
        >
          <Sun v-if="isDark" :size="20" /><Moon v-else :size="20" />
        </button>
        <a
          class="pill primary header-download"
          :href="download"
          aria-label="Скачать для Mac"
          title="Скачать для Mac"
        >
          <AppleIcon /> Скачать
        </a>
      </div>
      <button
        class="ml-3 p-1 lg:hidden"
        :aria-expanded="menuOpen"
        aria-label="Меню"
        aria-controls="site-menu"
        @click="menuOpen = !menuOpen"
      >
        <X v-if="menuOpen" /><Menu v-else />
      </button>
    </header>
    <main id="main" @click="menuOpen = false">
      <NuxtPage />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
header {
  height: 80px;
}
nav {
  display: flex;
  gap: clamp(16px, 2vw, 36px);
  color: var(--color-ink);
  font-size: 15px;
  font-weight: 600;
}
nav a {
  opacity: 0.65;
  transition:
    opacity 0.18s,
    color 0.18s;
}
nav a:is(:hover, :focus-visible, [aria-current='page'], .sectionActive) {
  opacity: 1;
  color: var(--brand);
}
nav a:is([aria-current='page'], .sectionActive) {
  text-decoration: underline 2px;
  text-underline-offset: 6px;
}
header .pill {
  height: 40px;
  padding-inline: 19px;
  font-size: 14px;
  gap: 8px;
}
@media (width >= 465px) {
  .menu-download {
    display: none;
  }
}
@media (width < 465px) {
  .header-download {
    display: none;
  }
}
@media (width<1024px) {
  header {
    height: 68px;
  }
  .menu {
    display: none;
  }
  .menu.open {
    position: absolute;
    top: 100%;
    inset-inline: 0;
    padding: 16px;
    background: var(--color-panel);
    display: block;
    border: 1px solid var(--color-line);
    border-radius: 16px;
    box-shadow: 0 15px 40px var(--shadow);
  }
  nav {
    flex-direction: column;
    gap: 0;
  }
  nav a {
    padding: 10px;
  }
}
</style>
