import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="mx-auto w-[min(880px,92vw)] py-20">
      <section className="panel p-8">
        <p className="font-mono text-xs uppercase tracking-[.24em] text-eveq-accent">404</p>
        <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">Page not found</h1>
        <p className="mt-5 text-eveq-muted">That page is not available. Live routes stay closed until LIVE_SESSIONS_ENABLED is set.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-gradient-to-r from-eveq-accent2 to-eveq-accent3 px-5 py-3 font-bold shadow-glow">
          Back home
        </Link>
      </section>
    </main>
  );
}
