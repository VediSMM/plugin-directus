# VediSMM — items Directus в черновики соцсетей

VediSMM связывает коллекции Directus с публикацией в соцсетях. Авторизованные пользователи Directus могут отправлять items в черновики или очереди публикации VediSMM через endpoint extension.

## Возможности

- Endpoint extension для Directus 10.10 и Directus 11.
- Маппинг title/name, body/content/description, публичного URL, выбранных получателей и tracking options в строгий draft input VediSMM.
- API base URL и токен задаются через environment variables.
- Проверка Directus accountability user и CSRF token.
- Проверка npm artifact и Docker smoke.

## Требования

Для работы нужен аккаунт VediSMM и персональный токен доступа. VediSMM — внешний сервис для планирования и публикации контента в соцсетях.

Маркетплейс: [Directus Marketplace](https://directus.com/extensions).
