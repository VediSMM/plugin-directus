const { assert, exists, read } = require('./helpers');

const requiredFiles = [
  'src/index.js',
  'src/endpoint.js',
  'src/services/content-mapper.js',
  'src/services/idempotency.js',
  'src/services/vedismm-gateway.js',
  'src/services/submission-service.js',
];

for (const file of requiredFiles) {
  assert.equal(exists(file), true, `${file} exists`);
}

const pkg = JSON.parse(read('package.json'));
assert.equal(pkg.name, '@vedismm/directus-extension-vedismm');
assert.equal(pkg['directus:extension'].type, 'endpoint');
assert.ok(pkg.keywords.includes('directus-extension'));
assert.ok(pkg.peerDependencies.directus.includes('<12.0.0'));

const mapper = require('../src/services/content-mapper');
const draft = mapper.fromItem({
  id: 42,
  title: '  Directus &amp; VediSMM  ',
  body: '<p>Hello&nbsp;<strong>Directus</strong></p>',
  slug: 'directus-vedismm',
  date_updated: '2026-07-21T01:00:00.000Z',
}, {
  collection: 'articles',
  publicUrl: 'https://example.test/articles/directus-vedismm',
  accountIds: ['101', '101'],
  groupIds: ['201'],
  mediaIds: ['301'],
});

assert.equal(draft.title, 'Directus & VediSMM');
assert.equal(draft.content, 'Hello Directus');
assert.equal(draft.link, 'https://example.test/articles/directus-vedismm');
assert.deepEqual(draft.account_ids, [101]);
assert.deepEqual(draft.group_ids, [201]);
assert.deepEqual(draft.media_ids, [301]);
assert.equal(draft.metadata.cms, 'directus');
assert.equal(draft.metadata.collection, 'articles');

const idempotency = require('../src/services/idempotency');
assert.equal(
  idempotency.forAction('install-abc', 'articles', 42, '2026-07-21T01:00:00.000Z', 'draft'),
  'cms:install-abc:articles:42:2026-07-21T01-00-00.000Z:draft'
);

const endpointSource = read('src/endpoint.js');
assert.ok(endpointSource.includes('req.accountability?.user'));
assert.ok(endpointSource.includes('csrfToken'));

console.log('Directus domain tests passed.');
