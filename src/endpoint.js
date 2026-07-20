'use strict';

const createGateway = require('./services/vedismm-gateway');
const createSubmissionService = require('./services/submission-service');

module.exports = function registerEndpoint(router, context) {
  const gateway = createGateway({
    baseUrl: process.env.VEDISMM_API_BASE_URL || 'https://vedismm.ru/api/v1',
    token: process.env.VEDISMM_API_TOKEN || '',
  });
  const submissionService = createSubmissionService({
    gateway,
    installId: process.env.VEDISMM_INSTALL_ID || 'directus',
  });

  router.post('/submit', async (req, res, next) => {
    try {
      if (!req.accountability?.user) {
        res.status(403).json({ error: 'vedismm_permission_denied' });
        return;
      }
      const csrfToken = req.headers['x-csrf-token'] || req.body?.csrfToken;
      if (!csrfToken) {
        res.status(400).json({ error: 'vedismm_invalid_csrf' });
        return;
      }

      const { collection, itemId, action = 'draft', selection = {}, publicUrl } = req.body || {};
      const ItemsService = context.services.ItemsService;
      const service = new ItemsService(collection, {
        schema: req.schema,
        accountability: req.accountability,
      });
      const item = await service.readOne(itemId);

      const result = await submissionService.submitItem(item, {
        collection,
        publicUrl,
        accountIds: selection.accountIds || selection.account_ids || [],
        groupIds: selection.groupIds || selection.group_ids || [],
        mediaIds: selection.mediaIds || selection.media_ids || [],
      }, {
        hasPermission: true,
        csrfValid: true,
        action,
      });
      res.json(result);
    } catch (error) {
      next(error);
    }
  });
};
