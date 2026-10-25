import { MMKV } from 'react-native-mmkv';
import * as Crypto from 'expo-crypto';

const storage = new MMKV({ id: 'device-meta' });
const KEY = 'device_id';

/**
 * Returns a stable, unique device identifier that persists across app restarts.
 * Generated once on first launch and stored in MMKV.
 */
export function getDeviceId(): string {
  let id = storage.getString(KEY);
  if (!id) {
    id = Crypto.randomUUID();
    storage.set(KEY, id);
  }
  return id;
}
