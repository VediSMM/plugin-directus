const { assert, exists, read } = require('./helpers');
const mapButton = require('../src/services/content-mapper').fromItem;
assert.equal(mapButton({ id: 1 }, { vkMessageButton: true }).vk_message_button, true);
assert.equal(mapButton({ id: 1 }, { vk_message_button: true }).vk_message_button, true);
assert.equal(mapButton({ id: 1 }, { vkMessageButton: 'false' }).vk_message_button, undefined);


const requiredFiles = [
  'src/index.js',
  'src/endpoint.js',
  'src/services/content-mapper.js',
  'src/services/idempotency.js',
  'src/services/vedismm-gateway.js',
  'src/services/submission-service.js',
  'src/module/index.mjs',
  'src/module/TrackingSettings.mjs',
];

for (const file of requiredFiles) {
  assert.equal(exists(file), true, `${file} exists`);
}

const pkg = JSON.parse(read('package.json'));
assert.equal(pkg.name, '@vedismm/directus-extension-vedismm');
assert.equal(pkg['directus:extension'].type, 'bundle');
assert.deepEqual(pkg['directus:extension'].path, { app: 'dist/app.js', api: 'dist/api.js' });
assert.ok(pkg['directus:extension'].entries.some((entry) => entry.type === 'endpoint' && entry.name === 'vedismm'));
assert.ok(pkg['directus:extension'].entries.some((entry) => entry.type === 'module' && entry.name === 'vedismm-settings'));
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
  shortenLinks: true,
  addSource: true,
});

assert.equal(draft.title, 'Directus & VediSMM');
assert.equal(draft.content, 'Hello Directus');
assert.equal(draft.link, 'https://example.test/articles/directus-vedismm');
assert.deepEqual(draft.account_ids, [101]);
assert.deepEqual(draft.group_ids, [201]);
assert.deepEqual(draft.media_ids, [301]);
assert.deepEqual(Object.keys(draft).sort(), [
  'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
]);
assert.deepEqual(draft.options, { tracking: { shorten_links: true, add_source: true } });
assert.deepEqual(mapper.fromItem({ id: 1 }, { shortenLinks: false, addSource: true }).options,
  { tracking: { shorten_links: false, add_source: false } });
for (const rejected of [1, 'true', '1', null, undefined]) {
  assert.deepEqual(mapper.fromItem({ id: 1 }, { shortenLinks: rejected, addSource: true }).options,
    { tracking: { shorten_links: false, add_source: false } });
}
const unchanged = 'https://example.test/a?utm_source=old&utm_term=first&utm_term=second#frag';
assert.equal(mapper.fromItem({ id: 1, body: unchanged }, { shortenLinks: true, addSource: true }).content, unchanged);

const idempotency = require('../src/services/idempotency');
assert.equal(
  idempotency.forAction('install-abc', 'articles', 42, '2026-07-21T01:00:00.000Z', 'draft'),
  'cms:install-abc:articles:42:2026-07-21T01-00-00.000Z:draft'
);

const endpointSource = read('src/endpoint.js');
assert.ok(endpointSource.includes('req.accountability?.user'));
assert.ok(endpointSource.includes('csrfToken'));

console.log('Directus domain tests passed.');
