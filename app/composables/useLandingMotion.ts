import { scopeMotion, type MotionScope } from 'motion'

// Scope selectors to the component and undo animations when the page or OS preference changes.
export function useLandingMotion(
  root: Readonly<Ref<HTMLElement | null>>,
  setup: (element: HTMLElement) => void,
  media?: string,
) {
  let scope: MotionScope | undefined
  onMounted(() => {
    const element = root.value!
    scope = scopeMotion(element, () => setup(element), {
      matchMedia: ['(prefers-reduced-motion: no-preference)', media].filter(Boolean).join(' and '),
    })
  })
  onBeforeUnmount(() => scope?.cancel())
}
