'use strict';

const mapper = require('./content-mapper');
const idempotency = require('./idempotency');

module.exports = function createSubmissionService({ gateway, installId = 'directus' }) {
  async function submitItem(item, options = {}, context = {}) {
    if (context.hasPermission !== true) {
      throw new Error('vedismm_permission_denied');
    }
    if (context.csrfValid !== true) {
      throw new Error('vedismm_invalid_csrf');
    }

    const version = item.date_updated || item.date_created || item.updated_at || '1';
    const draftInput = mapper.fromItem(item, options);
    const draftKey = idempotency.forAction(installId, options.collection || 'unknown', item.id, version, 'draft')
      + (draftInput.vk_message_button ? ':vk-message' : '');
    const draftResponse = await gateway.createDraft(draftInput, draftKey);
    const postId = draftResponse.body?.data?.id || 0;
    const postVersion = draftResponse.body?.data?.version || 1;
    const result = {
      postId,
      jobId: null,
      status: draftResponse.body?.data?.status || 'draft',
      audit: {
        requestId: draftResponse.headers?.['request-id'] || null,
      },
    };

    if (context.action === 'publish') {
      const publishKey = idempotency.forAction(installId, options.collection || 'unknown', item.id, version, 'publish');
      const publishResponse = await gateway.publish(postId, postVersion, publishKey);
      result.jobId = publishResponse.body?.data?.id || 0;
      result.status = publishResponse.body?.data?.status || 'queued';
      result.audit.requestId = publishResponse.headers?.['request-id'] || result.audit.requestId;
    }

    return result;
  }

  return { submitItem };
};
