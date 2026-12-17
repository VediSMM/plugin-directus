'use strict';

const TABLE = 'vedismm_extension_settings';
const KEY = 'tracking';

module.exports = function createSettingsStore(database) {
  if (!database) throw new Error('vedismm_database_unavailable');
  let initialized;

  async function ensureTable() {
    if (!initialized) {
      initialized = (async () => {
        if (!await database.schema.hasTable(TABLE)) {
          await database.schema.createTable(TABLE, (table) => {
            table.string('key', 64).primary();
            table.text('value').notNullable();
          });
        }
      })().catch((error) => {
        initialized = undefined;
        throw error;
      });
    }
    return initialized;
  }

  return {
    async get() {
      await ensureTable();
      const row = await database(TABLE).where({ key: KEY }).first();
      if (!row) return { shortenLinks: false, addSource: false };
      try {
        return JSON.parse(row.value);
      } catch (_error) {
        return { shortenLinks: false, addSource: false };
      }
    },

    async set(value) {
      await ensureTable();
      const row = { key: KEY, value: JSON.stringify(value) };
      if (await database(TABLE).where({ key: KEY }).first()) {
        await database(TABLE).where({ key: KEY }).update(row);
      } else {
        await database(TABLE).insert(row);
      }
      return value;
    },
  };
};
