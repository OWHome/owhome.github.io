<script setup lang="ts">
import { modulesRepo } from '#shared/extensions'
import { repo } from '~/content'
import { useSiteSeo } from '~/seo'

const sections = {
  start: 'Как создать расширение',
  manifest: 'Манифест и права',
  pack: 'Подпись и сборка',
  check: 'Проверка и установка',
  update: 'Выпуск обновления',
  official: 'Официальные расширения',
}
const description =
  'Создайте расширение на примере «Ресурсы роутера». Подготовьте манифест, подпишите пакет .owh и проверьте его перед установкой.'
useSiteSeo('Создание расширений — OWHome SDK v1', description, 'Создание расширений')
</script>
<template>
  <DocPage
    label="Разработчикам"
    title="OWHome SDK v1"
    :description="description"
    :sections="sections"
    :source="repo + '/tree/main/examples/resources'"
  >
    <template #start>
      <p>
        Соберём пакет «Ресурсы роутера» с помощью OWHome SDK v1. Он добавит в панель карточки с загрузкой
        процессора, объёмом свободной памяти и временем работы роутера.
      </p>
      <p>
        Для сборки достаточно Node.js 24 или новее. В приложении откройте «Как создать расширение» и
        нажмите «Сохранить инструкцию .md». Сохраните из неё <code>manifest.json</code> и
        <code>pack.mjs</code> в отдельную папку.
      </p>
      <p>
        Если у вас есть копия <a :href="repo">репозитория</a>, скопируйте готовый пример из корня
        проекта.
      </p>
      <pre><code>mkdir ~/owh-resources
cp examples/resources/{manifest.json,pack.mjs} ~/owh-resources/
cd ~/owh-resources</code></pre>
    </template>
    <template #manifest>
      <p>
        В <a :href="repo + '/blob/main/examples/resources/manifest.json'">манифесте примера</a> замените
        издателя <code>sample</code>, идентификатор, название и описание. Например, для издателя
        <code>myteam</code> укажите <code>myteam.resources</code>. Префикс
        <code>home.*</code> зарезервирован.
      </p>
      <p>
        Оставьте <code>api</code> равным <code>1</code>. Версия пакета состоит из трёх чисел, например
        <code>1.0.0</code>. В <code>router</code> укажите минимальную версию OpenWrt и необходимые
        службы.
      </p>
      <p>
        <strong>Права.</strong> Для чтения агрегированных показателей требуется
        <code>metrics.read</code>, для сохранения настроек модуля — <code>storage.private</code>. Это все
        доступные права пользовательского модуля SDK v1.
      </p>
      <p>
        <strong>Интерфейс.</strong> В поле <code>contributes</code> перечислите карточки и настройки
        модуля. В примере используются следующие значения.
      </p>
      <pre><code>["card.cpu", "card.memory", "card.uptime",
 "check.memory", "settings.threshold"]</code></pre>
    </template>
    <template #pack>
      <p>
        В папке с примером один раз создайте отдельный ключ издателя Ed25519. Храните его вне
        репозитория. Сохраните резервную копию и никому не передавайте закрытый ключ.
      </p>
      <pre><code>node pack.mjs keygen "$HOME/owh-publisher.pem"</code></pre>
      <p>Соберите архив и запишите отпечаток открытого ключа, который выведет сборщик.</p>
      <pre><code>node pack.mjs pack "$HOME/owh-publisher.pem" resources-1.0.0.owh</code></pre>
      <p>
        В архиве будут <code>manifest.json</code> и <code>signature.ed25519</code>. Максимальный размер
        манифеста — 32 КиБ, всего пакета — 384 КиБ.
      </p>
    </template>
    <template #check>
      <p>
        Для проверки через CLI откройте терминал в корне репозитория OWHome. Понадобятся pnpm и Go
        указанных в проекте версий. При необходимости измените путь к файлу.
      </p>
      <pre><code>pnpm extension check "$HOME/owh-resources/resources-1.0.0.owh"</code></pre>
      <p>
        Подключитесь к роутеру. В «Расширениях» нажмите «Выбрать архивы», откройте пакет, сверьте
        отпечаток издателя и подтвердите права. Во вкладке «Установленные» можно изменить порог
        предупреждения о памяти.
      </p>
    </template>
    <template #update>
      <p>
        Сохраните <code>id</code> и ключ издателя, увеличьте <code>version</code> и повторите сборку с
        новым именем файла. Каждое обновление нужно подтвердить. Предыдущий пакет доступен во вкладке
        «Установленные».
      </p>
    </template>
    <template #official>
      <p>
        Исходники официальных модулей собраны в <a :href="modulesRepo">репозитории расширений</a>.
        Готовые подписанные файлы можно <NuxtLink to="/modules">скачать из каталога</NuxtLink>. Для
        самостоятельной сборки официального пакета нужны исходники OWHome и ключ соответствующего
        издателя. Выполните команды из папки модуля, заменив пути своими.
      </p>
      <pre><code>export OWH_HOME=/path/to/openwrt-home
export OWH_KEY=/path/to/publisher.pem
./build.sh "$PWD/dist/module.owh"
pnpm --dir "$OWH_HOME" extension check "$PWD/dist/module.owh"</code></pre>
      <p>
        Панель поставляется в <code>panel.js</code>. Для службы также нужны <code>driver.wasm</code> и
        <code>runtime.json</code>. Подробнее см.
        <a :href="repo + '/blob/main/docs/extensions.md#official'">описание официальных модулей</a> и
        <a :href="repo + '/blob/main/docs/service-driver.md'">контракт драйвера</a>.
      </p>
    </template>
  </DocPage>
</template>
