const mac = { label: 'Скачать для Mac', icon: 'apple' }
const platforms = {
  windows: { label: 'Скачать для Windows', icon: 'windows', note: 'Windows 10 и 11 · x64 · EXE' },
  mac: { ...mac, note: 'macOS 14+ · Apple Silicon и Intel · DMG' },
  silicon: { ...mac, note: 'macOS 14+ · Apple Silicon · arm64.dmg' },
  intel: { ...mac, note: 'macOS 14+ · Intel · x86_64.dmg' },
  linux: {
    label: 'Скачать для Linux',
    icon: 'linux',
    note: 'Linux x64 · DEB · Проверено на Ubuntu 24.04',
  },
  other: { label: 'Скачать', icon: 'download', note: 'Windows · macOS · Linux' },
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
    const arch = cpu?.architecture ?? ''
    if (/^x86/i.test(arch)) return 'intel'
    if (/^arm/i.test(arch)) return 'silicon'
    return 'mac'
  }
  if (/Linux/i.test(os) || /Linux/i.test(ua)) {
    if (/aarch64|armv\d|arm64|i[3-6]86/i.test(browser.platform)) return 'other'
    return 'linux'
  }
  return 'other'
}

export function useDownloadPlatform() {
  const platform = useState<Platform>('download-platform', () => 'other')
  const download = computed(() => platforms[platform.value])
  return { platform, download }
}
