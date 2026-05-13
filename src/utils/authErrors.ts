import { TFunction } from 'i18next';

/**
 * Detects if a Supabase auth error is caused by HIBP (Have I Been Pwned)
 * leaked password protection or generic weak password rules.
 *
 * Supabase returns a few possible signals:
 *  - error.code === 'weak_password'
 *  - message contains "pwned" / "compromised" / "data breach"
 *  - message contains "weak" + "password"
 */
export function isLeakedOrWeakPasswordError(error: any): boolean {
  if (!error) return false;
  const code = String(error.code ?? '').toLowerCase();
  const msg = String(error.message ?? '').toLowerCase();

  if (code === 'weak_password' || code === 'password_compromised') return true;

  return (
    msg.includes('pwned') ||
    msg.includes('compromised') ||
    msg.includes('data breach') ||
    msg.includes('has been leaked') ||
    msg.includes('known to be weak') ||
    (msg.includes('weak') && msg.includes('password'))
  );
}

/**
 * Returns a friendly, translated message for a Supabase auth error,
 * with special handling for HIBP / weak-password rejections.
 */
export function friendlyAuthErrorMessage(error: any, t: TFunction): string {
  if (isLeakedOrWeakPasswordError(error)) {
    return t('toast.leakedPasswordDesc');
  }
  return error?.message ?? t('toast.tryAgainError');
}

export function friendlyAuthErrorTitle(error: any, t: TFunction, fallback: string): string {
  if (isLeakedOrWeakPasswordError(error)) {
    return `🛡️ ${t('toast.leakedPasswordTitle')}`;
  }
  return fallback;
}