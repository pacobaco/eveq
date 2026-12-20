import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto w-[min(880px,92vw)] py-20">
      <section className="panel p-8">
        <p className="font-mono text-xs uppercase tracking-[.24em] text-babylon-gold">404</p>
        <h1 className="mt-4 font-serif text-5xl tracking-[-.06em]">Page not found</h1>
        <p className="mt-5 text-babylon-muted">That page is not available. Live sessions stay hidden until they are turned on.</p>
        <Link href="/live" className="mt-6 inline-block rounded-full bg-gradient-to-r from-babylon-amber to-babylon-red px-5 py-3 font-bold shadow-glow">
          Back to live
        </Link>
      </section>
    </main>
  );
}
