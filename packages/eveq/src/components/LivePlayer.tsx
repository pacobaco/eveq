import { HlsPlayer } from "./HlsPlayer";

/** Live or replay player. HLS streams use a video element; every other provider uses an iframe. */
export function LivePlayer({
  src,
  title,
  kind = "iframe",
  poster,
}: {
  src: string;
  title: string;
  kind?: "iframe" | "hls";
  poster?: string;
}) {
  return (
    <div className="overflow-hidden rounded-3xl border border-eveq-accent/30 bg-black/40">
      {kind === "hls" ? (
        <HlsPlayer src={src} title={title} poster={poster} />
      ) : (
        <iframe
          src={src}
          title={title}
          className="aspect-video w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      )}
    </div>
  );
}
