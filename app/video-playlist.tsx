import Image, { type StaticImageData } from "next/image";
import { videoPlaylists, youtubeThumbnailUrl, youtubeVideoUrl } from "@/lib/content";
import { ContentCarousel } from "./content-carousel";

export function VideoPlaylist({
  playlist,
  heading = playlist.title,
  artwork,
  artworkAlt = "",
  reverse = false,
}: {
  playlist: (typeof videoPlaylists)[number];
  heading?: string;
  artwork?: StaticImageData;
  artworkAlt?: string;
  reverse?: boolean;
}) {
  return (
    <section className={`content-collection${artwork ? ` content-showcase${reverse ? " content-showcase-reverse" : ""}` : ""}`} aria-labelledby={`playlist-${playlist.id}`}>
      {artwork && <figure className="content-showcase-artwork"><Image src={artwork} alt={artworkAlt} fill sizes="(max-width: 1000px) 100vw, 45vw" /></figure>}
      <div className={artwork ? "content-showcase-content" : undefined}>
        <header className="community-heading"><div><h2 id={`playlist-${playlist.id}`}>{heading}</h2><p className="community-mission">{playlist.description}</p></div><a className="button-outline" href={`https://www.youtube.com/playlist?list=${playlist.id}`} target="_blank" rel="noopener noreferrer">Ver lista completa</a></header>
        {playlist.videos.length ? <ContentCarousel title={playlist.title}>{playlist.videos.slice(0, 5).map((video) => (
          <li key={video.id}><a className="archive-card panel" href={youtubeVideoUrl(video.id, playlist.id)} target="_blank" rel="noopener noreferrer">
            <div className="archive-cover">
              <Image src={youtubeThumbnailUrl(video.id)} alt="" fill sizes="(max-width: 760px) 85vw, 380px" unoptimized />
            </div>
            <div className="archive-copy"><p className="article-eyebrow">{playlist.title}</p><h3>{video.title}</h3><span className="archive-read">Ver en YouTube</span></div>
          </a></li>
        ))}</ContentCarousel> : <p className="playlist-empty panel">Esta lista todavía no tiene vídeos públicos. Muy pronto habrá contenido.</p>}
      </div>
    </section>
  );
}
