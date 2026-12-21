import { notFound } from 'next/navigation';
import { isLiveSessionsEnabled, liveControlToken } from 'eveq/server';
import { ControlPanel } from './ControlPanel';

export const dynamic = 'force-dynamic';

export default function ControlPage() {
  if (!isLiveSessionsEnabled() || !liveControlToken()) notFound();
  return (
    <main className="mx-auto min-h-[100dvh] w-[min(560px,94vw)] px-1 py-8 pb-[max(2rem,env(safe-area-inset-bottom))]">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">Home screen</p>
      <h1 className="mt-3 font-serif text-5xl tracking-[-.06em]">Control</h1>
      <p className="mt-3 text-eveq-muted">Go Live, Stop, Switch Camera, Screen, and Save Replay. Large buttons for iPhone, iPad, and Android.</p>
      <div className="mt-8">
        <ControlPanel />
      </div>
    </main>
  );
}
