<script setup lang="ts">
import { repo } from '~/content'
import { useSiteSeo } from '~/seo'

const sections = {
  mac: 'Windows, macOS и Linux',
  router: 'Подключение к роутеру',
  metrics: 'Доступные показатели',
  meter: 'Учёт трафика',
  extensions: 'Расширения',
}
const description =
  'Что понадобится для подключения к OWHome и какие функции зависят от прошивки, оборудования и настроек сети'
useSiteSeo(
  'Совместимость OWHome с Windows, macOS, Linux и роутерами OpenWrt',
  description,
  'Совместимость',
)
</script>
<template>
  <DocPage
    label="Документация"
    title="Совместимость"
    :description="description"
    :sections="sections"
    :source="repo + '#ru-support'"
  >
    <template #mac>
      <p>
        <strong>Windows 10 и 11 (x64).</strong> Для запуска предварительной сборки нужен Microsoft Edge
        WebView2 Runtime
      </p>
      <p>
        <strong>Mac.</strong> Поддерживается macOS 14 и новее. Для Apple Silicon и Intel доступны
        отдельные образы DMG
      </p>
      <p>
        <strong>Linux x64.</strong> Пакет DEB проверен на Ubuntu 24.04. Для сохранения паролей
        и резервных копий нужна разблокированная служба Secret Service, например GNOME Keyring
      </p>
      <p>
        Чтобы открыть сохранённый снимок или посмотреть демонстрационные данные, подключаться к роутеру
        не нужно
      </p>
    </template>
    <template #router>
      <p>
        Для мониторинга нужны установленная OpenWrt, доступ по SSH с паролем и права на чтение системных
        показателей. Приложение не устанавливает и не обновляет прошивку
      </p>
      <p>
        Подключение проверяли на виртуальном роутере с OpenWrt 25.12.7 (ARM64). Для физических моделей
        и других сборок совместимость пока не подтверждена
      </p>
      <NuxtLink to="/guide#connect">Первое подключение →</NuxtLink>
    </template>
    <template #metrics>
      <p>
        <strong>Интернет.</strong> Приложение читает состояние логического интерфейса <code>wan</code>
        и его счётчики. При другом имени интерфейса часть показателей может отсутствовать
      </p>
      <p>
        <strong>Wi-Fi.</strong> Для сведений о каналах и подключениях нужна утилита <code>iw</code>.
        Данные о шуме и занятости эфира зависят от драйвера
      </p>
      <p>
        <strong>Роутер.</strong> Для показателей памяти нужен <code>MemAvailable</code>,
        для температуры — доступный датчик процессора или системы на кристалле
      </p>
    </template>
    <template #meter>
      <p>
        График скорости WAN доступен без установки службы. Чтобы собирать итоги за день и месяц,
        в разделе «Трафик» включите учёт на роутере
      </p>
      <p>
        Проверенная конфигурация — OpenWrt 25.12.7, права root, штатный мост LAN, интерфейс WAN
        и поддержка netdev в nftables. Ускорение потоков должно быть отключено
      </p>
      <p>
        Нужно минимум 512 КиБ в overlay, 2 МиБ в <code>/tmp</code> и 16 МиБ доступной оперативной памяти
      </p>
    </template>
    <template #extensions>
      <p>
        У каждого пакета свои требования к службам, архитектуре и ресурсам. Перед изменением настроек
        роутера сохраните резервную копию
      </p>
      <NuxtLink to="/modules">Сверить требования расширений →</NuxtLink>
    </template>
  </DocPage>
</template>
