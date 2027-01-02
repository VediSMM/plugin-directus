# Changelog

## 1.7.0

Open RSS and Atom setup in the owner workspace and check for duplicate submissions.

## [1.6.0] - 2026-12-28

- Document client-bound agency credentials for server publishing.

## [1.5.1] - 2026-12-23

- Support draft creation with a VediSMM token scoped to one VK community. Reject conflicting selections before sending a request.

## [1.5.0] - 2026-12-20

- Open the VediSMM audience report and optionally read workspace audience data on the server with analytics:read.

## 1.4.1 - 2026-12-19

- The plugin identifies the CMS in authenticated requests and reports HTTP 429.

## 1.4.0 - 2026-12-17

- Add an optional VK community message button to new drafts.

## [1.3.0] - 2026-12-17

- Use native Directus controls, localized English and Russian labels, concise help and recoverable error states.
- Show only the presence of a server token and stop outgoing submissions without credentials.
- Support both Directus 10 role checks and Directus 11 policies and exclude system collections.
- Include setup and draft request examples in both languages with the installable archive.

## [1.2.0] - 2026-12-03

- Link to the VediSMM calendar, CSV import and connected accounts in the CMS documentation.
- Explain inactive social connections, API token problems, and transient provider failures without exposing raw upstream error bodies.

## 1.1.0 - 2026-08-15

- Keep draft payloads within the strict `PostCreateRequest` key set; CMS identity remains only in the separately derived idempotency key.
- Convert the package to a native Directus bundle containing its endpoint and admin module.
- Add strict nested tracking settings with server-side dependency clamping and persistence.
- Verify accountability, configured credentials, and the production HTTP submission path.
- Require native Directus administrator accountability for external submission.
- Document unchanged inputs and exact `utm_source`/`utm_term` precedence in English and Russian.
- Initialize the independent Directus plugin repository boundary.
- Add distribution, contribution, and security documents.
