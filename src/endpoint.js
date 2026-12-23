'use strict';

const createGateway = require('./services/vedismm-gateway');
const createSubmissionService = require('./services/submission-service');
const { normalizeTracking } = require('./services/content-mapper');
const createSettingsStore = require('./services/settings-store');

module.exports = function registerEndpoint(router, context) {
  const env = context.env || process.env;
  const gateway = createGateway({
    baseUrl: env.VEDISMM_API_BASE_URL || 'https://vedismm.ru/api/v1',
    token: env.VEDISMM_API_TOKEN || '',
  });
  const submissionService = createSubmissionService({
    gateway,
    installId: env.VEDISMM_INSTALL_ID || 'directus',
  });
  const settingsStore = context.settingsStore || createSettingsStore(context.database);

  router.get('/settings', async (req, res, next) => {
    try {
      if (!isAdmin(req)) return res.status(403).json({ error: 'vedismm_permission_denied' });
      res.json({ ...await readSettings(settingsStore), tokenConfigured: gateway.configured });
    } catch (error) {
      next(error);
    }
  });

  router.put('/settings', async (req, res, next) => {
    try {
      if (!isAdmin(req)) return res.status(403).json({ error: 'vedismm_permission_denied' });
      const value = publicSettings(req.body || {});
      await settingsStore.set(value);
      res.json(value);
    } catch (error) {
      next(error);
    }
  });

  router.post('/submit', async (req, res, next) => {
    try {
      if (!isAdmin(req)) {
        res.status(403).json({ error: 'vedismm_permission_denied' });
        return;
      }
      const csrfToken = req.headers['x-csrf-token'] || req.body?.csrfToken;
      if (!csrfToken) {
        res.status(400).json({ error: 'vedismm_invalid_csrf' });
        return;
      }

      const { collection, itemId, action = 'draft', selection = {}, publicUrl } = req.body || {};
      if (typeof collection !== 'string' || !collection || collection.startsWith('directus_') || collection === 'vedismm_extension_settings') {
        return res.status(400).json({ error: 'vedismm_invalid_collection' });
      }
      const ItemsService = context.services.ItemsService;
      const service = new ItemsService(collection, {
        schema: req.schema || await context.getSchema(),
        accountability: req.accountability,
      });
      const item = await service.readOne(itemId);

      const saved = await readSettings(settingsStore);
      const tracking = normalizeTracking({
        shortenLinks: own(selection, 'shortenLinks', 'shorten_links') ? selection.shortenLinks ?? selection.shorten_links : saved.shortenLinks,
        addSource: own(selection, 'addSource', 'add_source') ? selection.addSource ?? selection.add_source : saved.addSource,
      });
      const result = await submissionService.submitItem(item, {
        collection,
        publicUrl,
        accountIds: selection.accountIds || selection.account_ids || [],
        groupIds: selection.groupIds || selection.group_ids || [],
        ...((selection.vkMessageButton ?? selection.vk_message_button ?? saved.vkMessageButton) === true
          ? { vkMessageButton: true } : {}),
        mediaIds: selection.mediaIds || selection.media_ids || [],
        shortenLinks: tracking.shorten_links,
        addSource: tracking.add_source,
      }, {
        hasPermission: true,
        csrfValid: true,
        action,
      });
      res.json(result);
    } catch (error) {
      if (error instanceof createGateway.ApiError) {
        return res.status(error.code === 'community_token_restricted' ? 403 : error.code === 'inactive_account' ? 422 : 502).json({ error: error.toResponse() });
      }
      next(error);
    }
  });
};

function isAdmin(req) {
  return req.accountability?.user && req.accountability.admin === true;
}

function own(value, camel, snake) {
  return Object.prototype.hasOwnProperty.call(value, camel) || Object.prototype.hasOwnProperty.call(value, snake);
}

function publicSettings(settings) {
  const tracking = normalizeTracking(settings);
  return { shortenLinks: tracking.shorten_links, addSource: tracking.add_source,
    ...(settings.vkMessageButton === true ? { vkMessageButton: true } : {}) };
}

async function readSettings(store) {
  return publicSettings(await store.get() || {});
}
