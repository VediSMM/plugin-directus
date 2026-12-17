# VediSMM for Directus

Set link defaults for new drafts in the VediSMM admin page. Saving settings or content in Directus does not publish anything. Your integration creates a draft through `POST /vedismm/submit`. Use the [VediSMM calendar](https://vedismm.ru/app/calendar) to schedule posts.

Configure short links and network attribution with English and Russian help and save feedback.

Requires Directus 10.10–10.x / 11, server access, a VediSMM account and a server-side API token. VediSMM is an external service for scheduling and publishing social media posts. Use Directus administrator credentials. Specify a custom collection and its item primary key in `itemId`. System collections under `directus_*` are excluded.
