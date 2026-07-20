const { assert, read } = require('./helpers');
const createSubmissionService = require('../src/services/submission-service');

const calls = [];
const gateway = {
  async createDraft(draftInput, idempotencyKey) {
    calls.push({ path: '/posts', draftInput, idempotencyKey });
    return { headers: { 'request-id': 'fixture-draft' }, body: { data: { id: 301, status: 'draft', version: 1 } } };
  },
  async publish(postId, version, idempotencyKey) {
    calls.push({ path: `/posts/${postId}/publish`, body: { version }, idempotencyKey });
    return { headers: { 'request-id': 'fixture-publish' }, body: { data: { id: 401, status: 'queued' } } };
  },
};

const service = createSubmissionService({ gateway, installId: 'install-abc' });

(async () => {
  const result = await service.submitItem({
    id: 42,
    title: 'Title',
    body: '<p>Body</p>',
    date_updated: '2026-07-21T01:00:00.000Z',
  }, {
    collection: 'articles',
    publicUrl: 'https://example.test/articles/title',
    accountIds: ['101'],
    groupIds: [],
    mediaIds: [],
  }, {
    hasPermission: true,
    csrfValid: true,
    action: 'publish',
  });

  assert.equal(result.postId, 301);
  assert.equal(result.jobId, 401);
  assert.equal(calls[0].idempotencyKey, 'cms:install-abc:articles:42:2026-07-21T01-00-00.000Z:draft');
  assert.equal(calls[1].idempotencyKey, 'cms:install-abc:articles:42:2026-07-21T01-00-00.000Z:publish');
  assert.deepEqual(calls[1].body, { version: 1 });
  assert.equal(result.audit.requestId, 'fixture-publish');

  await assert.rejects(() => service.submitItem({ id: 42 }, {}, { hasPermission: false, csrfValid: true }), /vedismm_permission_denied/);
  await assert.rejects(() => service.submitItem({ id: 42 }, {}, { hasPermission: true, csrfValid: false }), /vedismm_invalid_csrf/);

  const gatewaySource = read('src/services/vedismm-gateway.js');
  assert.ok(gatewaySource.includes('Authorization'));
  assert.ok(gatewaySource.includes('Idempotency-Key'));
  assert.ok(gatewaySource.includes('process.env.VEDISMM_API_TOKEN'));

  console.log('Directus submission tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
