// JavaScript | storage.js | Safari Web Extension, isolated content world
// Expose only the four local settings methods used by Dot Ads.
globalThis.dotAdsVNPreferences = (() => {
  "use strict";
  const db = browser.storage.local;
  const prefix = "dotads:v3:";
  const key = name => prefix + String(name);
  const GM = Object.freeze({
    async getValue(name, fallback) {
      const k = key(name), data = await db.get(k);
      return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : fallback;
    },
    async setValue(name, value) { await db.set({[key(name)]: value}); },
    async deleteValue(name) { await db.remove(key(name)); },
    async listValues() {
      const keys = typeof db.getKeys === "function" ? await db.getKeys() : Object.keys(await db.get(null));
      return keys.filter(k => k.startsWith(prefix)).map(k => k.slice(prefix.length));
    }
  });
  return Object.freeze({
    GM,
    async enabled() {
      try { return (await db.get("dotadsEnabled")).dotadsEnabled !== false; }
      catch (_) { return false; }
    }
  });
})();
