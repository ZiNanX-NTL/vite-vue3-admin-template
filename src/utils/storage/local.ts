import localforage from 'localforage';
import { decrypto, encrypto } from '../crypto';

interface StorageData<T> {
  value: T;
  expire: number | null;
}
/** localStorage的存储数据的类型 */
interface Local {
  /** 用户token */
  token: string;
  /** 用户刷新token */
  refreshToken: string;
  /** 用户信息 */
  userInfo: any;
  /** 多页签路由信息 */
  multiTabRoutes: App.GlobalTabRoute[];
}

function createLocalStorage<T extends Local = Local>(isEncryption = false) {
  /** 默认缓存期限为7天 */
  const DEFAULT_CACHE_TIME = 60 * 60 * 24 * 7;

  function set<K extends keyof T>(key: K, value: T[K], expire: number | null = DEFAULT_CACHE_TIME) {
    const storageData: StorageData<T[K]> = {
      value,
      expire: expire !== null ? Date.now() + expire * 1000 : null
    };
    let json;
    if (isEncryption) {
      json = encrypto(storageData);
    } else {
      json = JSON.stringify(storageData);
    }
    window.localStorage.setItem(key as string, json);
  }

  function get<K extends keyof T>(key: K, hasExpire?: true): T[K] | null;
  function get<K extends keyof T>(key: K, hasExpire: false): StorageData<T[K]> | null;
  function get<K extends keyof T>(key: K, hasExpire: boolean): T[K] | StorageData<T[K]> | null;
  function get<K extends keyof T>(key: K, hasExpire = true): T[K] | StorageData<T[K]> | null {
    const json = window.localStorage.getItem(key as string);
    if (json) {
      let storageData: StorageData<T[K]> | null = null;
      try {
        if (isEncryption) {
          storageData = decrypto(json);
        } else {
          storageData = JSON.parse(json);
        }
      } catch {
        // 防止解析失败
      }
      if (storageData) {
        if (hasExpire) {
          const { value, expire } = storageData;
          // 在有效期内直接返回
          if (expire === null || expire >= Date.now()) {
            return value as T[K];
          }
        } else {
          return storageData;
        }
      }
      remove(key);
      return null;
    }
    return null;
  }

  function remove(key: keyof T) {
    window.localStorage.removeItem(key as string);
  }
  function clear() {
    window.localStorage.clear();
  }

  return {
    set,
    get,
    remove,
    clear
  };
}

export const localStg = createLocalStorage(false);

type Driver = 'local' | 'indexedDB' | 'webSQL';
export function createLocalforage(driver: Driver) {
  const driverMap = {
    local: localforage.LOCALSTORAGE,
    indexedDB: localforage.INDEXEDDB,
    webSQL: localforage.WEBSQL
  };

  localforage.config({
    driver: driverMap[driver]
  });

  return localforage;
}
