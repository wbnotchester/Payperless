// Armazenamento da API simulada.
// - metadados (contas, sessões, documentos): localStorage, em JSON
// - ficheiros originais: IndexedDB (idb-keyval), porque o localStorage só guarda ~5 MB de texto
// Os testes usam as versões em memória.

import { createStore, del, get, set } from 'idb-keyval'

/** @typedef {{ get(key: string): any, set(key: string, value: any): void, remove(key: string): void }} KvStore */
/** @typedef {{ get(key: string): Promise<Blob | undefined>, set(key: string, blob: Blob): Promise<void>, remove(key: string): Promise<void> }} FileStore */

/** @returns {KvStore} */
export function createLocalStorageKv(prefix = 'payperless.mock.') {
  return {
    get(key) {
      try {
        const raw = window.localStorage.getItem(prefix + key)
        return raw ? JSON.parse(raw) : undefined
      } catch {
        return undefined
      }
    },
    set(key, value) {
      window.localStorage.setItem(prefix + key, JSON.stringify(value))
    },
    remove(key) {
      window.localStorage.removeItem(prefix + key)
    },
  }
}

/** @returns {KvStore} */
export function createMemoryKv() {
  const map = new Map()
  return {
    get: (key) => (map.has(key) ? structuredClone(map.get(key)) : undefined),
    set: (key, value) => map.set(key, structuredClone(value)),
    remove: (key) => map.delete(key),
  }
}

/** Ficheiros em IndexedDB. A base só é aberta no primeiro uso. @returns {FileStore} */
export function createIdbFileStore(dbName = 'payperless-mock', storeName = 'files') {
  let store
  const getStore = () => (store ??= createStore(dbName, storeName))
  return {
    get: (key) => get(key, getStore()),
    set: (key, blob) => set(key, blob, getStore()),
    remove: (key) => del(key, getStore()),
  }
}

/** @returns {FileStore} */
export function createMemoryFileStore() {
  const map = new Map()
  return {
    get: async (key) => map.get(key),
    set: async (key, blob) => void map.set(key, blob),
    remove: async (key) => void map.delete(key),
  }
}
