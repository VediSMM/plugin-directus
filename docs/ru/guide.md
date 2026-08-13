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

## Трекинг ссылок

Bundle VediSMM регистрирует и нативный endpoint, и admin-only модуль. Включите
модуль в **Settings → Settings → Module Bar**. Его две настройки изначально
выключены. **Сокращать ссылки** просит ВедиSMM создать отдельную короткую ссылку
для каждой целевой площадки. **Добавлять источник площадки** доступна только при
включённом сокращении. Сохранение или отправка с выключенным сокращением
сбрасывает источник на сервере. Endpoint требует нативную admin-accountability
Directus для отправки, чтения и изменения настроек; эта accountability
также передаётся в `ItemsService`.

Расширение сохраняет и восстанавливает два значения из серверного settings
store, затем передаёт только `options.tracking.shorten_links` и
`options.tracking.add_source`. Настройку включает только булево `true`; похожие
строки и числа отклоняются. Контент и URL не переписываются, состояние созданных
ссылок не хранится.

UTM precedence выполняется на сервере: если непустой `utm_source` отсутствует,
ВедиSMM добавляет `utm_source=<network>` и сохраняет существующий `utm_term`.
Если `utm_source` уже есть, ВедиSMM сохраняет его, а все значения `utm_term`
заменяет (или добавляет одно) ровно одним `utm_term=<network>`. Все остальные
query-параметры, encoded values, их порядок и fragment остаются без изменений.

Исходящий запрос черновика использует только серверные `VEDISMM_API_BASE_URL` и
Bearer `VEDISMM_API_TOKEN`; browser input не может задавать ни одно из этих
значений.

Официальный маркетплейс: [Directus Marketplace](https://directus.com/extensions).

## Публикация

Запустите `npm pack` или `bash scripts/package.sh --check`, чтобы проверить npm artifact перед отправкой пакета в Directus Marketplace.
