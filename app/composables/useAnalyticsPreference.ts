type Preference = 'on' | 'off' | 'seen' | 'new'

export function useAnalyticsPreference() {
  const { counterId } = useSitePrivacy()
  const key = 'owh-privacy-v1-' + counterId
  const preference = useState<Preference | null>('analytics-preference', () => null)
  const enabled = computed(() => preference.value !== null && preference.value !== 'off')
  const temporary = useState('analytics-temporary', () => false)

  function restore() {
    try {
      const value = localStorage.getItem(key)
      if (value === null) preference.value = 'new'
      else if (value === 'on' || value === 'off' || value === 'seen') preference.value = value
      // The former consent banner stored { allow, at }. Keep existing refusals.
      else preference.value = JSON.parse(value)?.allow === true ? 'on' : 'off'
    } catch {
      preference.value = 'off'
    }
  }

  function save(value: Exclude<Preference, 'new'>) {
    preference.value = value
    try {
      localStorage.setItem(key, value)
      temporary.value = false
    } catch {
      temporary.value = true
    }
  }

  return { key, preference, enabled, temporary, restore, save }
}
