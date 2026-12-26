# OWHome

[Сайт и документация OWHome](https://perchikkirill.github.io/openwrt-home-site/) для пользователей OpenWrt. Проект на Nuxt 4, Vue 3, TypeScript и Tailwind CSS.

## Локальный запуск

Понадобятся Node.js 24.12 или новее и pnpm 11. Версия pnpm закреплена в `package.json`.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Сайт откроется на [localhost:3100](http://localhost:3100/). Для запуска достаточно этого репозитория.

## Структура

- `app/pages` — главная, возможности, инструкции, совместимость, SDK, обновления и каталог расширений.
- `app/components` — навигация, оглавление, окно приложения и другие общие компоненты.
- `shared/extensions.ts` — описание и версии расширений. Маршруты из `shared/sitePaths.ts` используются при генерации страниц и карты сайта.
- `public/preview` — готовая браузерная сборка пяти экранов OWHome. Виртуальный роутер использует вымышленные данные и не подключается по SSH. При обновлении превью заменяйте каталог целиком, сохраняя точку входа `tools/showcase.html` и относительные пути к ресурсам.
- `public/screens` — снимки интерфейса в двух темах. Обзор лежит в `public`.
- `app/components/OgImage` — шаблоны обложек для ссылок. При сборке `nuxt-og-image` создаёт JPEG 1200 × 630 для каждой страницы. Короткий заголовок передаётся третьим аргументом `useSiteSeo`. Для новой страницы можно добавить иконку в `Network.takumi.vue`.

Кнопки скачивания приложения ведут на [страницу релизов OWHome](https://github.com/PerchikKirill/openwrt-home/releases). При выходе версии обновите `runtimeConfig.public.version` в `nuxt.config.ts` и добавьте запись в `app/pages/updates.vue`.

Файлы расширений берутся из [последнего выпуска модулей](https://github.com/PerchikKirill/openwrt-home-modules/releases/latest). Для опубликованного модуля задайте версию и требования в `shared/extensions.ts`. При `version: null` ссылка на пакет и блок требований скрыты.

## Публикация

При пуше в `main` [GitHub Actions](https://github.com/PerchikKirill/openwrt-home-site/actions/workflows/pages.yml) проверяет типы, генерирует статические страницы и публикует содержимое `.output/public` в GitHub Pages. Путь проекта и адрес сайта берутся из настроек Pages. Запустить публикацию вручную можно через **Actions → Deploy OWHome to GitHub Pages → Run workflow**.

Проверить сборку для Pages можно локально.

```sh
pnpm typecheck
NUXT_APP_BASE_URL=/openwrt-home-site/ \
NUXT_SITE_URL=https://perchikkirill.github.io \
pnpm generate
```

Для другого домена или локальной разработки можно скопировать `.env.example` в `.env`. Значения для статического сайта задайте перед генерацией.

- `NUXT_APP_BASE_URL` — путь размещения с завершающим слешем. По умолчанию используется корень сайта.
- `NUXT_SITE_URL` — протокол и домен без пути. Nuxt добавляет `NUXT_APP_BASE_URL` к адресам страниц и изображений. Без него индексация отключена.
- `NUXT_PUBLIC_DOWNLOAD_URL` — прямая ссылка на публичный DMG. Оставьте пустой для ссылки на все релизы.
- `NUXT_PUBLIC_INTERACTIVE_PREVIEW=false` — показывать снимок экрана вместо интерактивного окна.

## Лицензия

Код и документация проекта доступны по [лицензии MIT](LICENSE). Сторонние компоненты распространяются на условиях своих лицензий.

Права на [название и логотип OWHome](BRANDING.md) остаются у Кирилла (PerchikKirill).
