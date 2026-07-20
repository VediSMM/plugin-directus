# VediSMM для Directus

VediSMM для Directus добавляет endpoint extension, который отправляет items Directus в VediSMM как черновики или задания публикации.

## Требования

- Directus 10.10 или 11.
- Node.js 18 или новее.
- Аккаунт VediSMM и персональный токен со scope `posts:write`, `posts:publish`, `accounts:read`, `groups:read`.

## Установка

1. Установите `@vedismm/directus-extension-vedismm`.
2. Укажите `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Сохраните `VEDISMM_API_TOKEN` в secret environment.
4. Перезапустите Directus.

Официальный маркетплейс: [Directus Marketplace](https://directus.com/extensions).

## Публикация

Запустите `npm pack` или `bash scripts/package.sh --check`, чтобы проверить npm artifact перед отправкой пакета в Directus Marketplace.
