import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';

const KEY = 'credvan.biometricUnlock';

/*
 * The "Use Face ID to unlock the app" preference. Stored on the device only (it is a local
 * convenience, not account data). The app-lock gate that reads it is not built yet, so for now
 * this records the choice after the user proves they can use biometrics.
 */
let enabled = false;
let loaded = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((notify) => notify());

async function load(): Promise<void> {
  if (loaded) return;
  loaded = true;
  try {
    enabled = (await AsyncStorage.getItem(KEY)) === '1';
  } catch {
    enabled = false;
  }
  emit();
}

const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
};

export function useBiometricEnabled(): boolean {
  useEffect(() => {
    load();
  }, []);
  return useSyncExternalStore(subscribe, () => enabled);
}

/** "FaceID" on iPhones, a generic name elsewhere (Android has fingerprint and face unlock). */
export const BIOMETRIC_NAME = Platform.OS === 'ios' ? 'FaceID' : 'biometrics';

export type EnableResult = 'enabled' | 'unavailable' | 'cancelled';

/** Turns the preference on, after the device confirms the user's face/fingerprint. */
export async function enableBiometricUnlock(): Promise<EnableResult> {
  const hardware = await LocalAuthentication.hasHardwareAsync();
  const enrolled = hardware && (await LocalAuthentication.isEnrolledAsync());
  if (!enrolled) return 'unavailable';

  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: `Confirm to enable ${BIOMETRIC_NAME}`,
    cancelLabel: 'Cancel',
  });
  if (!result.success) return 'cancelled';

  enabled = true;
  emit();
  await AsyncStorage.setItem(KEY, '1');
  return 'enabled';
}

export async function disableBiometricUnlock(): Promise<void> {
  enabled = false;
  emit();
  await AsyncStorage.setItem(KEY, '0');
}
