# VediSMM — Directus items to social media drafts

VediSMM connects Directus collections with social media publishing. Authenticated Directus users can send items to VediSMM drafts or publish queues through an endpoint extension.

## Highlights

- Endpoint extension for Directus 10.10 and Directus 11.
- Maps title/name, body/content/description, public URL, selected destinations and tracking options to the strict VediSMM draft input.
- Uses environment variables for API base URL and token.
- Checks Directus accountability user and CSRF token.
- npm artifact validation and Docker smoke checks.

## Requirements

This extension requires a VediSMM account and a personal access token. VediSMM is an external service used to schedule and publish social media content.

Marketplace URL: [Directus Marketplace](https://directus.com/extensions).
