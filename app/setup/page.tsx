import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { isSetupLocked, readSetupStatus } from 'eveq/server';
import { SetupWizard } from './SetupWizard';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Setup',
  robots: { index: false, follow: false },
};

export default async function SetupPage() {
  const status = readSetupStatus();
  const headerList = await headers();
  const host = headerList.get('x-forwarded-host') || headerList.get('host') || 'localhost:3000';
  const proto = headerList.get('x-forwarded-proto') || (host.includes('localhost') ? 'http' : 'https');
  const origin = `${proto}://${host}`;

  if (isSetupLocked()) {
    return (
      <main className="mx-auto w-[min(720px,92vw)] py-14">
        <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">Setup</p>
        <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">Already configured</h1>
        <p className="mt-4 text-eveq-muted">
          Setup is locked because live sessions and the control token are set on this host. Secret values are not shown.
        </p>
        <ul className="panel mt-8 grid gap-2 p-6 text-sm text-eveq-muted">
          <li>Live sessions: {status.liveEnabled ? 'on' : 'off'}</li>
          <li>Stream target: {status.streamConfigured ? 'configured' : 'not configured'}</li>
          <li>Control token: {status.controlTokenSet ? 'set' : 'unset'}</li>
          <li>Bridge secret: {status.bridgeSecretSet ? 'set' : 'unset'}</li>
          <li>Pairing code: {status.pairingCodeSet ? 'set' : 'unset'}</li>
          <li>Screen scene: {status.screenScene}</li>
        </ul>
      </main>
    );
  }

  return (
    <main className="mx-auto w-[min(720px,92vw)] py-14">
      <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">First launch</p>
      <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">Setup</h1>
      <p className="mt-4 text-eveq-muted">
        Guided platform, channel, Discord invite, Screen scene, and bridge pairing. eveq writes a copy-ready env snippet. It does not store secrets.
      </p>
      <div className="mt-8">
        <SetupWizard origin={origin} />
      </div>
    </main>
  );
}
