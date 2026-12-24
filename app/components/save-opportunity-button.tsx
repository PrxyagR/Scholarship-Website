'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function SaveOpportunityButton({
  opportunityId,
  opportunityTitle,
  initialSaved = false,
  isAuthenticated = false,
  returnTo = '/opportunities',
  onSavedChange,
}: {
  opportunityId: string;
  opportunityTitle: string;
  initialSaved?: boolean;
  isAuthenticated?: boolean;
  returnTo?: string;
  onSavedChange?: (opportunityId: string, saved: boolean) => void;
}) {
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const signInUrl = `/sign-in?message=save-required&next=${encodeURIComponent(returnTo)}`;

  const handleSave = async () => {
    if (pending) return;

    if (!isAuthenticated) {
      router.push(signInUrl);
      return;
    }

    setPending(true);
    setError('');

    try {
      const response = await fetch('/api/saved', {
        method: saved ? 'DELETE' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ opportunityId, returnTo }),
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: unknown;
        redirectTo?: unknown;
        saved?: unknown;
      } | null;

      if (response.status === 401 && typeof payload?.redirectTo === 'string') {
        router.push(payload.redirectTo);
        return;
      }

      if (!response.ok) {
        setError(
          payload?.error === 'setup'
            ? 'Saving is temporarily unavailable.'
            : 'That change did not save. Try again.',
        );
        return;
      }

      const nextSaved = Boolean(payload?.saved);
      setSaved(nextSaved);
      onSavedChange?.(opportunityId, nextSaved);

      if (['/saved', '/dashboard'].includes(window.location.pathname)) {
        router.refresh();
      }
    } catch {
      setError('That change did not save. Try again.');
    } finally {
      setPending(false);
    }
  };

  return (
    <span className="save-opportunity-control">
      <button
        className={`save-opportunity-button${saved ? ' is-saved' : ''}`}
        type="button"
        aria-pressed={saved}
        aria-label={saved ? `Remove ${opportunityTitle} from saved opportunities` : `Save ${opportunityTitle}`}
        onClick={handleSave}
        disabled={pending}
      >
        <span className="save-opportunity-icon" aria-hidden="true">
          {saved ? '♥' : '♡'}
        </span>
        <span>{pending ? 'Saving…' : saved ? 'Saved' : 'Save'}</span>
      </button>
      {error ? (
        <span className="save-opportunity-error" role="alert">
          {error}
        </span>
      ) : null}
    </span>
  );
}
