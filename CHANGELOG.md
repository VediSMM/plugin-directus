# Changelog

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
