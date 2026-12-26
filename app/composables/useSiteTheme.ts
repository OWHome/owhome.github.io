type ColorMode = 'system' | 'light' | 'dark'

export function useSiteTheme() {
  const preference = useCookie<ColorMode>('owh-color-mode', {
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })
  // The old site wrote "light" even when the visitor never touched the switch.
  const legacy = useCookie('owh-theme', { readonly: true })
  const mode = computed(() => preference.value ?? (legacy.value === 'dark' ? 'dark' : 'system'))
  const query = '(prefers-color-scheme: dark)'

  // GitHub Pages serves the same static HTML to everyone. Apply the palette before first paint.
  if (import.meta.server) {
    useHead({
      script: [
        {
          innerHTML: `(() => {
            const cookies = document.cookie.split('; ')
            const saved = cookies.find(c => c.startsWith('owh-color-mode='))?.split('=')[1]
            const mode = saved ?? (cookies.includes('owh-theme=dark') ? 'dark' : 'system')
            const dark = mode === 'dark' || (mode === 'system' && matchMedia('${query}').matches)
            document.documentElement.classList.toggle('dark', dark)
          })()`,
        },
      ],
    })
  }

  // Keep the prerendered icons and screenshots stable until Vue has hydrated them.
  const systemDark = ref<boolean>()
  const isDark = computed(() => {
    if (systemDark.value === undefined) return false
    return mode.value === 'system' ? systemDark.value : mode.value === 'dark'
  })
  onMounted(() => {
    const media = window.matchMedia(query)
    const sync = () => {
      systemDark.value = media.matches
    }
    sync()
    media.addEventListener('change', sync)
    onScopeDispose(() => media.removeEventListener('change', sync))
    watchEffect(() => document.documentElement.classList.toggle('dark', isDark.value))
  })

  const nextMode = computed<ColorMode>(() => {
    if (isDark.value !== systemDark.value) return 'system'
    return isDark.value ? 'light' : 'dark'
  })
  function toggleTheme() {
    preference.value = nextMode.value
  }
  return { isDark, nextMode, toggleTheme }
}
