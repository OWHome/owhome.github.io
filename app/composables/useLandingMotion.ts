type Root = Readonly<Ref<HTMLElement | null>>

// A visible section can still be covered by the demo or in a background tab.
export function useLandingMotion(
  root: Root,
  start: (element: HTMLElement) => VoidFunction,
  media = '(prefers-reduced-motion: no-preference)',
) {
  const covered = useState('preview-open', () => false)
  onMounted(() => {
    const element = root.value!
    const query = matchMedia(media)
    let visible = false
    let stop: VoidFunction | undefined
    function sync() {
      if (visible && !document.hidden && !covered.value && query.matches) {
        stop ??= start(element)
      } else {
        stop?.()
        stop = undefined
      }
    }
    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)!.isIntersecting
      sync()
    })
    observer.observe(element)
    watch(covered, sync)
    query.addEventListener('change', sync)
    document.addEventListener('visibilitychange', sync)
    onScopeDispose(() => {
      visible = false
      observer.disconnect()
      query.removeEventListener('change', sync)
      document.removeEventListener('visibilitychange', sync)
      stop?.()
    })
  })
}

// Entrance effects run at most once. Their natural resting state is the underlying CSS.
export function useLandingReveals(root: Root, effects: Record<string, (el: Element) => Animation[]>) {
  const seen = new WeakSet<Element>()
  useLandingMotion(root, (element) => {
    const running = new Map<Element, Animation[]>()
    const targets = new Map<Element, (el: Element) => Animation[]>()
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) {
          running.get(target)?.forEach((animation) => animation.cancel())
          continue
        }
        if (seen.has(target) || document.hidden) continue
        seen.add(target)
        const animations = targets.get(target)!(target)
        running.set(target, animations)
        Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
          running.delete(target)
          observer.unobserve(target)
        })
      }
    })
    for (const [selector, play] of Object.entries(effects)) {
      element.querySelectorAll(selector).forEach((target) => {
        if (seen.has(target)) return
        targets.set(target, play)
        observer.observe(target)
      })
    }
    return () => {
      observer.disconnect()
      running.forEach((group) => group.forEach((animation) => animation.cancel()))
    }
  })
}

export function reveal(
  elements: Iterable<Element>,
  from: Keyframe,
  duration: number,
  stagger = 0,
  easing = 'cubic-bezier(0.2,0.75,0.2,1)',
) {
  return Array.from(elements, (el, i) =>
    el.animate([from, {}], {
      duration,
      delay: i * stagger,
      easing,
      fill: 'backwards',
    }),
  )
}
