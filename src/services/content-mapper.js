'use strict';

function normalizeText(value) {
  return String(value || '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function ids(values) {
  return [...new Set((values || [])
    .map((value) => Number.parseInt(value, 10))
    .filter((value) => Number.isInteger(value) && value > 0))];
}

function fromItem(item, options = {}) {
  const title = normalizeText(item.title || item.name || item.slug || `Directus item ${item.id}`);
  const content = normalizeText(item.body || item.content || item.description || title);
  return {
    title,
    content,
    link: options.publicUrl || null,
    account_ids: ids(options.accountIds || options.account_ids || []),
    group_ids: ids(options.groupIds || options.group_ids || []),
    media_ids: ids(options.mediaIds || options.media_ids || []),
    options: {
      tracking: normalizeTracking(options),
    },
    metadata: {
      cms: 'directus',
      collection: options.collection || 'unknown',
      source_id: String(item.id || ''),
      source_version: item.date_updated || item.date_created || item.updated_at || '1',
    },
  };
}

function normalizeTracking(options = {}) {
  const shortenLinks = (options.shortenLinks ?? options.shorten_links) === true;
  const addSource = shortenLinks && (options.addSource ?? options.add_source) === true;
  return { shorten_links: shortenLinks, add_source: addSource };
}

module.exports = { fromItem, normalizeText, ids, normalizeTracking };
