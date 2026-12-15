const DB_NAME = 'sondhani-roster-db';
const DB_VERSION = 1;
const STORE_NAME = 'bootstrap';

export interface CachedBootstrap {
  donors?: any[];
  requests?: any[];
  siteSettings?: any;
  statsSummary?: any;
  timestamps: {
    cachedAt: number;
  };
}

async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = (event) => resolve((event.target as IDBOpenDBRequest).result);
    request.onerror = (event) => reject((event.target as IDBOpenDBRequest).error);
    request.onblocked = () => reject(new Error('IndexedDB upgrade blocked'));
  });
}

export async function getCachedBootstrap(): Promise<CachedBootstrap | null> {
  return new Promise((resolve) => {
    openDB().then((db) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const request = store.get('current');
      request.onsuccess = () => {
        const result = request.result;
        if (result) resolve(result as CachedBootstrap);
        else resolve(null);
      };
      tx.oncomplete = () => db.close();
    }).catch(() => resolve(null));
  });
}

export async function cacheBootstrap(data: {
  donors?: any[];
  requests?: any[];
  siteSettings?: any;
  statsSummary?: any;
}): Promise<void> {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const cached: CachedBootstrap = {
        ...data,
        timestamps: { cachedAt: Date.now() },
      };
      const request = store.put(cached, 'current');
      request.onsuccess = () => {
        tx.oncomplete = () => db.close();
        resolve();
      };
      request.onerror = (event) => {
        tx.oncomplete = () => db.close();
        reject((event.target as IDBRequest).error);
      };
      tx.onerror = (event) => {
        reject((event.target as IDBRequest).error);
      };
    }).catch(reject);
  });
}

export function clearBootstrapCache(): Promise<void> {
  return new Promise((resolve, reject) => {
    openDB().then((db) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const request = store.delete('current');
      request.onsuccess = () => {
        tx.oncomplete = () => db.close();
        resolve();
      };
      request.onerror = (event) => {
        tx.oncomplete = () => db.close();
        reject((event.target as IDBRequest).error);
      };
      tx.onerror = (event) => {
        reject((event.target as IDBRequest).error);
      };
    }).catch(() => resolve());
  });
}