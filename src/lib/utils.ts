import { type ClassValue, clsx } from 'clsx';
import { Linking } from 'react-native';
import { twMerge } from 'tailwind-merge';
import type { StoreApi, UseBoundStore } from 'zustand';

export function openLinkInBrowser(url: string) {
  Linking.canOpenURL(url).then((canOpen) => canOpen && Linking.openURL(url));
}

type WithSelectors<S> = S extends { getState: () => infer T }
  ? S & { use: { [K in keyof T]: () => T[K] } }
  : never;

export const createSelectors = <S extends UseBoundStore<StoreApi<object>>>(
  _store: S
) => {
  let store = _store as WithSelectors<typeof _store>;
  store.use = {};
  for (let k of Object.keys(store.getState())) {
    (store.use as any)[k] = () => store((s) => s[k as keyof typeof s]);
  }

  return store;
};

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// eslint-disable-next-line max-params
export function formatAmount(
  amount: number | string,
  style: 'currency' | 'decimal' = 'currency',
  fractionDigits: number = 2,
  limitter: boolean = true
): string {
  let num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) return 'Invalid amount';

  // Normalize -0 and near-zero values
  if (Math.abs(num) < 1e-6) num = 0;

  const amt = Math.abs(num);

  // if (amt >= 1e7 && limitter) {
  //   // 1 Crore = 1,00,00,000
  //   return `₹${(num / 1e7).toFixed(2).replace(/\.00$/, '')} Cr`;
  // }
  // else if (amt >= 1e5 && limitter) {
  //   // 1 Lakh = 1,00,000
  //   return `₹${(num / 1e5).toFixed(2).replace(/\.00$/, '')} L`;
  // }
  // else {
  // Below 1 cr → normal INR formatting
  return new Intl.NumberFormat('en-IN', {
    style,
    ...(style === 'currency' ? { currency: 'INR' } : {}),
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(num);
  // }
}

export function formatAmountFull(amount: number | string) {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;

  if (isNaN(num)) return 'Invalid amount';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(num);
  // return num.toLocaleString();
}

export function formatPercent(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'percent',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value / 100); // divide because Intl expects 0.25 → 25%
}

export function formatQty(qty: number): string {
  if (qty >= 1000) {
    // convert grams to kg
    const inKg = qty / 1000;
    return `${inKg.toLocaleString('en-IN', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 5,
    })} kg`;
  } else {
    // stay in grams
    return `${qty.toLocaleString('en-IN', {
      minimumFractionDigits: 3,
      maximumFractionDigits: 5,
    })} g`;
  }
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, ''); // remove non-digit characters
  if (digits.length < 2) return '*'.repeat(digits.length); // handle short input
  const masked = '*'.repeat(digits.length - 2) + digits.slice(-2);
  return masked;
}

/**
 * Indian phone number regex pattern
 * Matches: +91XXXXXXXXXX, 91XXXXXXXXXX, XXXXXXXXXX (10 digits)
 */
const INDIAN_PHONE_REGEX = /^(?:\+?91)?[6-9]\d{9}$/;

/**
 * Checks if a string is a valid Indian phone number
 */
export function isIndianPhoneNumber(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return INDIAN_PHONE_REGEX.test(digits) || INDIAN_PHONE_REGEX.test(value);
}

/**
 * Extracts phone number from authIds array
 * Returns the first valid Indian phone number found, or null if none
 */
export function extractPhoneFromAuthIds(
  authIds: { identifier: string }[] | undefined
): string | null {
  if (!authIds || authIds.length === 0) return null;

  for (const auth of authIds) {
    if (isIndianPhoneNumber(auth.identifier)) {
      // Return normalized phone number (just digits, with country code)
      const digits = auth.identifier.replace(/\D/g, '');
      // If it's 10 digits, add +91 prefix
      if (digits.length === 10) {
        return `+91${digits}`;
      }
      // If it's 12 digits starting with 91, add + prefix
      if (digits.length === 12 && digits.startsWith('91')) {
        return `+${digits}`;
      }
      return auth.identifier;
    }
  }

  return null;
}
