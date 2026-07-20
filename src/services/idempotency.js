'use strict';

function sanitize(value) {
  return String(value || 'unknown').replace(/[^A-Za-z0-9._-]/g, '-');
}

function forAction(installId, collection, itemId, version, action) {
  return `cms:${sanitize(installId)}:${sanitize(collection)}:${sanitize(itemId)}:${sanitize(version)}:${sanitize(action)}`;
}

module.exports = { forAction };
