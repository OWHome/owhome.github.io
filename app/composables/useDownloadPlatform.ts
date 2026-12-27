const platforms = {
  windows: { label: 'Скачать для Windows', note: 'Windows 10 и 11 · x64 · EXE' },
  mac: { label: 'Скачать для Mac', note: 'macOS 14+ · Apple Silicon · DMG' },
  intel: { label: 'Все версии', note: 'Версия для Mac с процессором Intel в разработке' },
  linux: { label: 'Все версии', note: 'Версия для Linux в разработке' },
  other: { label: 'Скачать', note: 'Windows x64 · macOS 14+ на Apple Silicon' },
}

type Platform = keyof typeof platforms
type Browser = Pick<Navigator, 'userAgent' | 'platform' | 'maxTouchPoints'> & {
  userAgentData?: {
    platform: string
    mobile: boolean
    getHighEntropyValues?: (keys: string[]) => Promise<{ architecture?: string }>
  }
}

export async function detectDownloadPlatform(browser: Browser): Promise<Platform> {
  const { userAgent: ua, userAgentData: hints, maxTouchPoints } = browser
  const os = hints?.platform || browser.platform
  if (hints?.mobile || /Android|iPhone|iPad|iPod|Windows Phone|CrOS/i.test(ua)) return 'other'
  if (/^Win/i.test(os) || /Windows NT/i.test(ua)) return 'windows'
  if (/^Mac/i.test(os) || /Macintosh/i.test(ua)) {
    // Desktop-mode iPadOS also reports MacIntel, as do Apple Silicon Macs.
    if (maxTouchPoints > 1) return 'other'
    const cpu = await hints?.getHighEntropyValues?.(['architecture']).catch(() => undefined)
    return /^x86/i.test(cpu?.architecture ?? '') ? 'intel' : 'mac'
  }
  if (/Linux/i.test(os) || /Linux/i.test(ua)) return 'linux'
  return 'other'
}

export function useDownloadPlatform() {
  const platform = useState<Platform>('download-platform', () => 'other')
  const download = computed(() => platforms[platform.value])
  return { platform, download }
}
