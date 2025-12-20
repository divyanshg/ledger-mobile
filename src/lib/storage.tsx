import { MMKV } from 'react-native-mmkv';
import { type StateStorage } from 'zustand/middleware';

export function _storage(id: string) {
  const storage = new MMKV({
    id,
    encryptionKey: `random_key_${id}`,
  });

  const zustandStorage: StateStorage = {
    setItem: (name: string, value: string | number | boolean | ArrayBuffer) => {
      return storage.set(name, value);
    },
    getItem: (name: string) => {
      const value = storage.getString(name);
      return value ?? null;
    },
    removeItem: (name: string) => {
      return storage.delete(name);
    },
  };

  return zustandStorage;
}
