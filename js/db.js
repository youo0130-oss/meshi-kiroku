/** db.js - IndexedDB ラッパー */
const DB = (() => {
  const DB_NAME = 'meshikiroku';
  const DB_VERSION = 1;
  let dbInstance = null;

  function openDB() {
    if (dbInstance) return Promise.resolve(dbInstance);
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('meals')) {
          const s = db.createObjectStore('meals', { keyPath: 'id', autoIncrement: true });
          s.createIndex('date', 'date', { unique: false });
        }
        if (!db.objectStoreNames.contains('templates')) db.createObjectStore('templates', { keyPath: 'id', autoIncrement: true });
        if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
      };
      req.onsuccess = (e) => { dbInstance = e.target.result; resolve(dbInstance); };
      req.onerror = (e) => reject(e.target.error);
    });
  }

  async function _add(store, data) {
    const db = await openDB();
    return new Promise((res, rej) => { const r = db.transaction(store,'readwrite').objectStore(store).add(data); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  }
  async function _put(store, data) {
    const db = await openDB();
    return new Promise((res, rej) => { const r = db.transaction(store,'readwrite').objectStore(store).put(data); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  }
  async function _get(store, key) {
    const db = await openDB();
    return new Promise((res, rej) => { const r = db.transaction(store,'readonly').objectStore(store).get(key); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  }
  async function _getAll(store) {
    const db = await openDB();
    return new Promise((res, rej) => { const r = db.transaction(store,'readonly').objectStore(store).getAll(); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); });
  }
  async function _delete(store, key) {
    const db = await openDB();
    return new Promise((res, rej) => { const r = db.transaction(store,'readwrite').objectStore(store).delete(key); r.onsuccess=()=>res(); r.onerror=()=>rej(r.error); });
  }

  async function getMealsByDate(dateStr) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const r = db.transaction('meals','readonly').objectStore('meals').index('date').getAll(dateStr);
      r.onsuccess = () => res(r.result.sort((a,b) => (a.time||'').localeCompare(b.time||'')));
      r.onerror = () => rej(r.error);
    });
  }

  async function getMealsByDateRange(start, end) {
    const db = await openDB();
    return new Promise((res, rej) => {
      const r = db.transaction('meals','readonly').objectStore('meals').index('date').getAll(IDBKeyRange.bound(start, end));
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }

  async function getDailySummary(dateStr) {
    const meals = await getMealsByDate(dateStr);
    const s = { date: dateStr, meals, totalCalories:0, totalProtein:0, totalFat:0, totalCarbs:0, mealCount: meals.length };
    meals.forEach(m => { s.totalCalories += m.totalCalories||0; s.totalProtein += m.totalProtein||0; s.totalFat += m.totalFat||0; s.totalCarbs += m.totalCarbs||0; });
    return s;
  }

  async function getSetting(key, def=null) { const r = await _get('settings', key); return r ? r.value : def; }
  async function setSetting(key, value) { return _put('settings', { key, value }); }

  return {
    openDB, getMealsByDate, getMealsByDateRange, getDailySummary, getSetting, setSetting,
    addMeal: (m) => _add('meals', { ...m, createdAt: Date.now() }),
    deleteMeal: (id) => _delete('meals', id),
    updateMeal: (m) => _put('meals', m),
    addTemplate: (t) => _add('templates', t),
    getAllTemplates: () => _getAll('templates'),
    deleteTemplate: (id) => _delete('templates', id),
  };
})();
