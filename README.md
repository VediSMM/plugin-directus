# VediSMM for Directus · 1.5.1

Set link defaults for new drafts in the VediSMM admin page. Saving settings or content in Directus does not publish anything. Your integration creates a draft through `POST /vedismm/submit`. Use the [VediSMM calendar](https://vedismm.ru/app/calendar) to schedule posts.

## Setup · Directus 10.10–10.x / 11

1. Extract the archive into your self-hosted extensions directory. Place `package.json`, `dist/app.js` and `dist/api.js` directly under `extensions/directus-extension-vedismm/` without an intermediate `package/` directory. In Docker use the volume mounted at `/directus/extensions`.
2. Create a [VediSMM API token](https://vedismm.ru/app/api) with `posts:write` for drafts. Add `posts:publish` only for queueing publications. Set `VEDISMM_API_TOKEN` in the server environment and choose a unique `VEDISMM_INSTALL_ID` for each site.
3. Restart Directus. As an administrator, enable VediSMM in the project settings under Module Bar and save. On first use Directus needs permission to create the `vedismm_extension_settings` table.

Open VediSMM to check whether a token is configured on the server. Follow the [guide](docs/en/guide.md) to test access by creating a draft. Both link settings are off by default.

[Русский](README.ru.md) · [Connected accounts](https://vedismm.ru/app/accounts) · [Import CSV](https://vedismm.ru/app/calendar/import)

## Development

Run `npm ci --ignore-scripts`, `npm test`, `npm run lint` and `npm run pack:check`. The archive is written to `dist/`. Use GitHub Issues for support and the repository security policy for private reports.

## VK “Message community” button

Opt in when creating a draft. Choose a VK ID community with messages enabled and add 1–10 photos to the draft in VediSMM. The button opens the chat of the publishing community. The top-level `vk_message_button` flag is off by default and independent of link tracking. Check the VK preview before publishing.

## Request limits

Authenticated requests send `plugin-directus` in `X-VediSMM-Client`. API, MCP, SDK and plugin requests share a per-user quota. On HTTP 429, wait for the number of seconds in `Retry-After`. Check usage in the [dashboard](https://vedismm.ru/app/api).

## Audience

Choose “View audience report” in the VediSMM panel and sign in to your [workspace](https://vedismm.ru/app/audience). Review followers or members by network and account, 1/7/30-day changes, history and Excel export. Opening the link requires no token changes.

For server integrations, use `getAudienceReport` with `days` (7, 30 or 90), optional `accountId` and `page` (starting at 1). `GET /api/v1/analytics/audience-report` requires `analytics:read`. Keep the token on the server and restrict report access to the workspace owner. Request the next page when `has_more` is true. `null` means a measurement is unavailable.
