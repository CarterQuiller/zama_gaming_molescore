/**
 * Storage Utilities
 * LocalStorage and IndexedDB helpers
 */

// Wallet Storage
export const WALLET_STORAGE_KEYS = {
  CONNECTED: "wallet.connected",
  LAST_CONNECTOR_ID: "wallet.lastConnectorId",
  LAST_ACCOUNTS: "wallet.lastAccounts",
  LAST_CHAIN_ID: "wallet.lastChainId",
} as const;

export function getWalletStorage(key: keyof typeof WALLET_STORAGE_KEYS): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(WALLET_STORAGE_KEYS[key]);
}

export function setWalletStorage(key: keyof typeof WALLET_STORAGE_KEYS, value: string): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(WALLET_STORAGE_KEYS[key], value);
}

export function clearWalletStorage(): void {
  if (typeof window === "undefined") return;
  Object.values(WALLET_STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

// Generic LocalStorage helpers
export async function get(key: string): Promise<string | null> {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(key);
}

export async function set(key: string, value: string): Promise<void> {
  if (typeof window === "undefined") return;
  localStorage.setItem(key, value);
}

export async function del(key: string): Promise<void> {
  if (typeof window === "undefined") return;
  localStorage.removeItem(key);
}

// Game History Storage (IndexedDB)
const DB_NAME = "molescore_db";
const DB_VERSION = 1;
const STORE_NAME = "decrypted_scores";

let db: IDBDatabase | null = null;

async function getDB(): Promise<IDBDatabase> {
  if (db) return db;
  
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      db = request.result;
      resolve(db);
    };
    
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: "key" });
        store.createIndex("account", "account", { unique: false });
      }
    };
  });
}

export interface DecryptedScore {
  key: string; // `${account}_${gameId}`
  account: string;
  gameId: number;
  score: number;
  decryptedAt: number;
}

export async function saveDecryptedScore(data: DecryptedScore): Promise<void> {
  const database = await getDB();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(data);
    
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

export async function getDecryptedScore(account: string, gameId: number): Promise<DecryptedScore | null> {
  const database = await getDB();
  const key = `${account.toLowerCase()}_${gameId}`;
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(key);
    
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error);
  });
}

export async function getAllDecryptedScores(account: string): Promise<DecryptedScore[]> {
  const database = await getDB();
  
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const index = store.index("account");
    const request = index.getAll(account.toLowerCase());
    
    request.onsuccess = () => resolve(request.result || []);
    request.onerror = () => reject(request.error);
  });
}

