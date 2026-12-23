const http = require('node:http');
const { assert, read } = require('./helpers');
const createSubmissionService = require('../src/services/submission-service');
const registerEndpoint = require('../src/endpoint');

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
  const scoped = (options = {}) => service.submitItem({ id: 42 }, options, { hasPermission: true, csrfValid: true });
  try {
    process.env.VEDISMM_VK_ACCOUNT_ID = '42';
    await scoped();
    await scoped();
    process.env.VEDISMM_VK_ACCOUNT_ID = '43';
    await scoped();
    assert.deepEqual(calls[0].draftInput.account_ids, [42]);
    assert.deepEqual(calls[2].draftInput.account_ids, [43]);
    assert.equal(calls[0].idempotencyKey, calls[1].idempotencyKey);
    assert.notEqual(calls[0].idempotencyKey, calls[2].idempotencyKey);
    await assert.rejects(scoped({ accountIds: [42] }), { code: 'community_token_restricted' });
    await assert.rejects(scoped({ groupIds: [42] }), { code: 'community_token_restricted' });
    process.env.VEDISMM_VK_ACCOUNT_ID = '42x';
    await assert.rejects(scoped(), { code: 'community_token_restricted' });
    assert.equal(calls.length, 3);
  } finally {
    delete process.env.VEDISMM_VK_ACCOUNT_ID;
    calls.length = 0;
  }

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
    shortenLinks: true,
    addSource: true,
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
  assert.deepEqual(Object.keys(calls[0].draftInput).sort(), [
    'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
  ]);
  assert.deepEqual(calls[0].draftInput.options, { tracking: { shorten_links: true, add_source: true } });

  await assert.rejects(() => service.submitItem({ id: 42 }, {}, { hasPermission: false, csrfValid: true }), /vedismm_permission_denied/);
  await assert.rejects(() => service.submitItem({ id: 42 }, {}, { hasPermission: true, csrfValid: false }), /vedismm_invalid_csrf/);

  const gatewaySource = read('src/services/vedismm-gateway.js');
  assert.ok(gatewaySource.includes('Authorization'));
  assert.ok(gatewaySource.includes('Idempotency-Key'));
  assert.ok(gatewaySource.includes('process.env.VEDISMM_API_TOKEN'));

  const handlers = {};
  const router = {
    get(path, handler) { handlers[`GET ${path}`] = handler; },
    put(path, handler) { handlers[`PUT ${path}`] = handler; },
    post(path, handler) { handlers[`POST ${path}`] = handler; },
  };
  const database = fakeDatabase({ shortenLinks: true, addSource: true });
  let received;
  const fakeApi = http.createServer((request, response) => {
    let raw = '';
    request.on('data', (chunk) => { raw += chunk; });
    request.on('end', () => {
      received = { url: request.url, authorization: request.headers.authorization, client: request.headers['x-vedismm-client'], body: JSON.parse(raw) };
      response.writeHead(200, { 'Content-Type': 'application/json', 'Request-Id': 'fake-http' });
      response.end(JSON.stringify({ data: { id: 501, status: 'draft', version: 1 } }));
    });
  });
  await new Promise((resolve) => fakeApi.listen(0, '127.0.0.1', resolve));
  const address = fakeApi.address();
  class ItemsService {
    constructor(collection, options) {
      assert.equal(collection, 'articles');
      assert.ok(options.accountability.user);
    }
    async readOne() { return { id: 77, title: 'Native route', body: 'https://e.test/x' }; }
  }
  registerEndpoint(router, {
    services: { ItemsService }, database,
    env: { VEDISMM_API_BASE_URL: `http://127.0.0.1:${address.port}/api/v1`, VEDISMM_API_TOKEN: 'configured-token' },
  });
  assert.equal(typeof handlers['POST /submit'], 'function');
  assert.equal(typeof handlers['GET /settings'], 'function');
  assert.equal(typeof handlers['PUT /settings'], 'function');
  const req = {
    accountability: { user: 'admin-1', admin: true }, schema: {},
    headers: { 'x-csrf-token': 'native' },
    body: { collection: 'articles', itemId: 77, selection: {} },
  };
  const response = responder();
  await handlers['POST /submit'](req, response, (error) => { throw error; });
  assert.equal(received.url, '/api/v1/posts');
  assert.equal(received.client, 'plugin-directus');
  assert.equal(received.authorization, 'Bearer configured-token');
  assert.deepEqual(Object.keys(received.body).sort(), [
    'account_ids', 'content', 'group_ids', 'link', 'media_ids', 'options', 'title',
  ]);
  assert.deepEqual(received.body.options, { tracking: { shorten_links: true, add_source: true } });
  assert.equal(response.body.postId, 501);

  const system = responder();
  await handlers['POST /submit']({ ...req, body: { collection: 'directus_users', itemId: 1 } }, system, (error) => { throw error; });
  assert.equal(system.statusCode, 400);

  const denied = responder();
  await handlers['POST /submit']({ accountability: null, headers: {}, body: {} }, denied, (error) => { throw error; });
  assert.equal(denied.statusCode, 403);

  const undefinedAdmin = responder();
  await handlers['POST /submit']({ accountability: { user: 'user-8' }, headers: {}, body: {} }, undefinedAdmin, (error) => { throw error; });
  assert.equal(undefinedAdmin.statusCode, 403);

  const authenticatedNonAdmin = responder();
  await handlers['POST /submit']({
    accountability: { user: 'user-9', admin: false },
    schema: {},
    headers: { 'x-csrf-token': 'native' },
    body: { collection: 'articles', itemId: 77 },
  }, authenticatedNonAdmin, (error) => { throw error; });
  assert.equal(authenticatedNonAdmin.statusCode, 403);
  await new Promise((resolve) => fakeApi.close(resolve));

  const nonAdmin = responder();
  await handlers['GET /settings']({ accountability: { user: 'user-9', admin: false } }, nonAdmin, (error) => { throw error; });
  assert.equal(nonAdmin.statusCode, 403);
  const update = responder();
  await handlers['PUT /settings']({ accountability: { user: 'admin-1', admin: true }, body: { shortenLinks: false, addSource: true } }, update, (error) => { throw error; });
  assert.deepEqual(update.body, { shortenLinks: false, addSource: false });
  const get = responder();
  await handlers['GET /settings']({ accountability: { user: 'admin-1', admin: true } }, get, (error) => { throw error; });
  assert.deepEqual(get.body, { shortenLinks: false, addSource: false, tokenConfigured: true });

  console.log('Directus submission tests passed.');
})().catch((error) => {
  console.error(error);
  process.exit(1);
});

function responder() {
  return {
    statusCode: 200, body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
  };
}

function fakeDatabase(initial) {
  let tableExists = false;
  const rows = new Map([['tracking', { key: 'tracking', value: JSON.stringify(initial) }]]);
  function database() {
    let key;
    return {
      where(filter) { key = filter.key; return this; },
      async first() { return rows.get(key); },
      async update(row) { rows.set(key, row); },
      async insert(row) { rows.set(row.key, row); },
    };
  }
  database.schema = {
    async hasTable() { return tableExists; },
    async createTable(_name, define) {
      const column = { primary() { return column; }, notNullable() { return column; } };
      define({ string() { return column; }, text() { return column; } });
      tableExists = true;
    },
  };
  return database;
}
