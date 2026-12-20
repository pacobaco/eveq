import { isPoweredByBadgeEnabled } from 'eveq/server';

type BadgeVariant = 'footer' | 'overlay';

/** Configurable credit. Links to this app's landing page. Hidden when EVEQ_POWERED_BY_BADGE is off. */
export function PoweredByBadge({ variant = 'footer' }: { variant?: BadgeVariant }) {
  if (!isPoweredByBadgeEnabled()) return null;

  const overlay = variant === 'overlay';
  return (
    <a
      href="/"
      className={overlay ? 'powered-by-badge powered-by-badge-overlay' : 'powered-by-badge'}
      rel="noreferrer"
    >
      powered by eveq
    </a>
  );
}
