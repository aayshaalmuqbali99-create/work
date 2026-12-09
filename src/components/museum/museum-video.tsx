/** "#t=0.5" on file videos makes browsers show a real frame instead of a black box before playing. */
/** Museum video: an uploaded / bundled file (native player) or a YouTube link (privacy-enhanced embed). */
export function MuseumVideo({ video, title }: { video: { kind: "file" | "youtube"; src: string; caption: string }; title: string }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-[22px] bg-black shadow-xl">
        {video.kind === "youtube" ? (
          <iframe
            src={video.src}
            title={video.caption || title}
            className="aspect-video w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
            loading="lazy"
            allowFullScreen
          />
        ) : (
          <video src={video.src.includes("#") ? video.src : `${video.src}#t=0.5`} controls playsInline preload="metadata" className="aspect-video w-full" aria-label={video.caption || title} />
        )}
      </div>
      {video.caption && <figcaption className="mt-2 text-sm text-muted">{video.caption}</figcaption>}
    </figure>
  );
}
