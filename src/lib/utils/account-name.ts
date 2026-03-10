import { type Account } from '@/api/accounts';

/**
 * Get the display name for an account as seen by the current viewer.
 *
 * - When the current user is an ADMIN (userKey = 'user'), they see their own
 *   label for the user → adminDisplayName.
 * - When the current user is a USER (userKey = 'admin'), they see their own
 *   label for the admin → userDisplayName.
 *
 * Falls back to the real full name when no display name is set.
 */
export function getAccountDisplayName(
  account: Partial<Account> | undefined,
  userKey: 'user' | 'admin'
): string {
  if (!account) return '';

  const displayName =
    userKey === 'user' ? account.adminDisplayName : account.userDisplayName;

  if (displayName) return displayName;

  // Fall back to real name
  const person = account[userKey];
  if (!person) return '';

  return `${person.firstName} ${person.middleName ?? ''} ${person.lastName}`.trim();
}

/**
 * Get the real name (ignoring displayName) for showing in subtitles
 */
export function getAccountRealName(
  account: Partial<Account> | undefined,
  userKey: 'user' | 'admin'
): string {
  if (!account) return '';

  const person = account[userKey];
  if (!person) return '';

  return `${person.firstName} ${person.middleName ?? ''} ${person.lastName}`.trim();
}
