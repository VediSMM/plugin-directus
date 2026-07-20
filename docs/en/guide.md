# VediSMM for Directus

VediSMM for Directus adds an endpoint extension that sends Directus items to VediSMM as social media drafts or publish jobs.

## Requirements

- Directus 10.10 or 11.
- Node.js 18 or newer.
- A VediSMM account and a personal access token with `posts:write`, `posts:publish`, `accounts:read`, and `groups:read` scopes.

## Installation

1. Install `@vedismm/directus-extension-vedismm`.
2. Set `VEDISMM_API_BASE_URL=https://vedismm.ru/api/v1`.
3. Set `VEDISMM_API_TOKEN` in your secret environment.
4. Restart Directus.

Official marketplace: [Directus Marketplace](https://directus.com/extensions).

## Publishing

Run `npm pack` or `bash scripts/package.sh --check` to verify the npm artifact before submitting the package to Directus Marketplace.
