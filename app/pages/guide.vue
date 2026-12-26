<script setup lang="ts">
import { releasesUrl, repo } from '~/content'
import { useSiteSeo } from '~/seo'

const { downloadUrl } = useRuntimeConfig().public
const sections = {
  install: 'Установка на Mac',
  connect: 'Первое подключение',
  overview: 'Что проверить в обзоре',
  extensions: 'Установка расширений',
  help: 'Если нет данных',
}
const description =
  'Как установить OWHome на Mac, подключить роутер по SSH и добавить расширения из файлов .owh.'
useSiteSeo('Подключение роутера OpenWrt к Mac — инструкция OWHome', description, 'Как подключить роутер')
</script>
<template>
  <DocPage
    label="Документация"
    title="OWHome на Mac"
    :description="description"
    :sections="sections"
    :source="repo"
  >
    <template #install>
      <p>
        Понадобятся Mac с чипом Apple Silicon, macOS 14 или новее и роутер с уже установленной OpenWrt.
        Для чтения показателей нужен доступ по SSH с паролем.
      </p>
      <p v-if="downloadUrl"><a :href="downloadUrl">Скачайте OWHome для Mac</a>.</p>
      <p v-else>
        Откройте <a :href="releasesUrl">релизы OWHome на GitHub</a> и выберите файл DMG в разделе Assets.
        Если готового образа нет, соберите его из исходников.
      </p>
      <details>
        <summary class="font-semibold text-brand">Как собрать OWHome из исходников</summary>
        <p>
          Соберите приложение из <a :href="repo + '#ru-mac'">исходников на GitHub</a>. Установите Xcode,
          Node.js 24.12 или новее, pnpm 11 и версию Go из
          <a :href="repo + '/blob/main/go.mod'">go.mod</a>.
        </p>
        <pre><code>git clone {{ repo }}.git
cd openwrt-home
pnpm install --frozen-lockfile
LOCAL_PREVIEW=1 pnpm dmg</code></pre>
        <p>Готовый образ появится в папке <code>release/</code> проекта.</p>
      </details>
      <p>Откройте образ DMG, перетащите OWHome в «Программы» и запустите приложение.</p>
    </template>
    <template #connect>
      <ol>
        <li>
          Подключите Mac к домашней сети. Введите локальный адрес роутера, например
          <code>192.168.1.1</code>, без <code>https://</code>.
        </li>
        <li>При необходимости измените пользователя и порт в «Параметрах SSH».</li>
        <li>
          Сверьте отпечаток ключа SHA-256 с отпечатком роутера из независимого доверенного источника. При
          несовпадении отмените вход.
        </li>
        <li>Введите пароль в системном окне. При желании включите «Запомнить пароль».</li>
      </ol>
      <p>Для базового мониторинга устанавливать службы на роутер не нужно.</p>
    </template>
    <template #overview>
      <p>
        <strong>Обзор.</strong> При открытом окне показатели обновляются каждые 15 секунд. Статус WAN
        показывает состояние интерфейса. Чтобы проверить доступ в интернет, откройте «Диагностика →
        Интернет» и нажмите «Проверить связь».
      </p>
      <p>
        <strong>Устройства.</strong> Найдите телефон или ноутбук по имени, IP или MAC. Для незнакомого
        устройства проверьте адрес в его сетевых настройках. При смене частного MAC появляется новая
        запись.
      </p>
      <p>
        <strong>Трафик.</strong> График показывает фактический обмен данными. Для итогов за сутки и месяц
        нужен отдельный учёт на совместимом роутере. Перед включением проверьте
        <NuxtLink to="/compatibility#meter">требования к учёту</NuxtLink>.
      </p>
    </template>
    <template #extensions>
      <ol>
        <li>
          В <NuxtLink to="/modules">каталоге расширений</NuxtLink> проверьте требования к роутеру и
          скачайте нужные файлы <code>.owh</code>. Распаковывать их не нужно.
        </li>
        <li>
          Подключитесь к роутеру в OWHome. Откройте «Расширения → Выбрать архивы» и выберите один или
          несколько файлов.
        </li>
        <li>
          Проверьте издателя и разрешения каждого пакета. Изменения на роутере приложение попросит
          подтвердить отдельно.
        </li>
      </ol>
      <p>
        В OWHome 0.3.3 устанавливайте и обновляйте расширения из файлов. Кнопка GitHub в этой версии
        приложения ведёт по старым адресам. Для обновления выберите файл с более новой версией модуля.
      </p>
      <NuxtLink to="/developers#start">Как создать своё расширение →</NuxtLink>
    </template>
    <template #help>
      <p>
        Если связь прервалась, проверьте адрес роутера и нажмите «Подключиться снова». До восстановления
        соединения приложение показывает результаты последнего чтения.
      </p>
      <p>
        Если пусты отдельные карточки, проверьте наличие интерфейса <code>wan</code>, утилиты
        <code>iw</code> для Wi-Fi и датчика температуры. Для нестандартных прошивок часть показателей
        может быть недоступна.
      </p>
      <NuxtLink to="/compatibility">Совместимость и источники данных →</NuxtLink>
    </template>
  </DocPage>
</template>
