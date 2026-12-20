export function LivePlayer({ src, title }: { src: string; title: string }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-babylon-gold/30 bg-black/40">
      <iframe
        src={src}
        title={title}
        className="aspect-video w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin"
      />
    </div>
  );
}
