import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Development-only component to verify i18n instance consistency.
 * Checks that useTranslation() returns the same instance as window.__i18n
 */
export function I18nDiagnostics() {
  const { i18n: hookI18n } = useTranslation();

  useEffect(() => {
    if (process.env.NODE_ENV === 'development' && typeof window !== 'undefined') {
      const globalI18n = (window as any).__i18n;
      if (globalI18n && hookI18n === globalI18n) {
        console.log('[I18nDiagnostics] ✅ Instance match verified');
      } else {
        console.error('[I18nDiagnostics] ❌ i18n instance mismatch detected!');
        console.error('Hook instance:', hookI18n);
        console.error('Global instance:', globalI18n);
      }
    }
  }, [hookI18n]);

  return null; // This component renders nothing
}

