import { readFile, writeFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { videoPlaylists } from "../lib/content.ts";

const videoIdPattern = /^[A-Za-z0-9_-]{11}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

const desktopUserAgent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

async function publicPage(url, fetchImpl) {
  const response = await fetchImpl(url, { headers: { "user-agent": desktopUserAgent } });
  if (!response.ok) throw new Error(`YouTube page failed with HTTP ${response.status}`);
  return response.text();
}

function parsePageJson(text, name) {
  try {
    return JSON.parse(text);
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new Error(`Invalid JSON in YouTube ${name}: ${error.message}`);
  }
}

function initialData(html, name) {
  const match = new RegExp(`var ${name}\\s*=\\s*`).exec(html);
  if (!match) throw new Error(`YouTube page is missing ${name}; its format may have changed`);
  const start = match.index + match[0].length;
  let inString = false;
  let escaped = false;
  let depth = 0;
  if (html[start] === "{") {
    for (let i = start; i < html.length; i++) {
      const character = html[i];
      if (inString) {
        if (escaped) escaped = false;
        else if (character === "\\") escaped = true;
        else if (character === '"') inString = false;
      } else if (character === '"') inString = true;
      else if (character === "{") depth++;
      else if (character === "}" && --depth === 0) return parsePageJson(html.slice(start, i + 1), name);
    }
  } else if (html[start] === "'") {
    for (let i = start + 1; i < html.length; i++) {
      if (escaped) escaped = false;
      else if (html[i] === "\\") escaped = true;
      else if (html[i] === "'") {
        const encoded = html.slice(start + 1, i).replace(/\\x([0-9a-f]{2})/gi, "\\u00$1").replace(/\\'/g, "'");
        return parsePageJson(parsePageJson(`"${encoded}"`, name), name);
      }
    }
  }
  throw new Error(`Invalid ${name} on YouTube page`);
}

function recentPlaylistIds(html, playlistId) {
  const data = initialData(html, "ytInitialData");
  const tabs = data.contents?.twoColumnBrowseResultsRenderer?.tabs;
  if (!Array.isArray(tabs)) throw new Error("YouTube playlist contents are unavailable");
  const tab = tabs.find(({ tabRenderer }) => tabRenderer?.selected)?.tabRenderer;
  const sections = tab?.content?.sectionListRenderer?.contents;
  if (!Array.isArray(sections)) throw new Error("YouTube playlist entries are unavailable");
  const videos = [];
  for (const section of sections) {
    for (const item of section.itemSectionRenderer?.contents ?? []) {
      const video = item.lockupViewModel;
      const endpoint = video?.rendererContext?.commandContext?.onTap?.innertubeCommand?.watchEndpoint;
      if (video?.contentType !== "LOCKUP_CONTENT_TYPE_VIDEO" || endpoint?.playlistId !== playlistId) continue;
      if (!videoIdPattern.test(video.contentId) || endpoint.videoId !== video.contentId || !Number.isInteger(endpoint.index)) {
        throw new Error("Invalid video in YouTube playlist");
      }
      videos.push({ id: video.contentId, index: endpoint.index });
    }
  }
  videos.sort((a, b) => a.index - b.index);
  if (!videos.length || new Set(videos.map(({ index }) => index)).size !== videos.length ||
    new Set(videos.map(({ id }) => id)).size !== videos.length) {
    throw new Error("YouTube playlist has no usable or uniquely ordered videos");
  }
  return videos.slice(0, 3).map(({ id }) => id);
}

function videoMetadata(html, id, now) {
  const data = initialData(html, "ytInitialPlayerResponse");
  const video = data.videoDetails;
  const metadata = data.microformat?.playerMicroformatRenderer;
  if (data.playabilityStatus?.status !== "OK" || video?.videoId !== id ||
    video.isPrivate !== false || metadata?.isUnlisted !== false ||
    typeof video.title !== "string" || !video.title.trim() ||
    typeof metadata.publishDate !== "string" || !Number.isFinite(Date.parse(metadata.publishDate))) {
    throw new Error(`Public video metadata is unavailable for ${id}`);
  }
  const timestamp = Date.parse(metadata.publishDate);
  if (timestamp > now.getTime()) return null;
  return { id, title: video.title, publishedAt: new Date(timestamp).toISOString().slice(0, 10), timestamp };
}

export async function syncTalks({ playlistId, dataPath, imagesPath, fetchImpl = fetch, now = new Date() }) {
  const existing = JSON.parse(await readFile(dataPath, "utf8"));
  if (!Array.isArray(existing) || !existing.length || existing.some((video) =>
    !videoIdPattern.test(video.id) || typeof video.title !== "string" ||
    (video.publishedAt !== undefined && !datePattern.test(video.publishedAt)))) {
    throw new Error("Invalid Tech Riders Talks catalogue");
  }
  const dates = existing.flatMap(({ publishedAt }) => publishedAt ? [publishedAt] : []);
  if (!dates.length) throw new Error("Tech Riders Talks catalogue has no publication dates");
  const cutoff = dates.toSorted().at(-1);
  const knownIds = new Set(existing.map(({ id }) => id));
  const playlistUrl = new URL("https://www.youtube.com/playlist");
  playlistUrl.search = new URLSearchParams({ list: playlistId, cbrd: "1", ucbcb: "1" });
  const ids = recentPlaylistIds(await publicPage(playlistUrl, fetchImpl), playlistId);
  const additions = [];
  for (const id of ids.filter((id) => !knownIds.has(id))) {
    const url = new URL("https://www.youtube.com/watch");
    url.search = new URLSearchParams({ v: id, cbrd: "1", ucbcb: "1" });
    const video = videoMetadata(await publicPage(url, fetchImpl), id, now);
    if (video && video.publishedAt >= cutoff) additions.push(video);
  }
  additions.sort((a, b) => b.timestamp - a.timestamp || a.id.localeCompare(b.id));
  if (!additions.length) return 0;

  const thumbnails = await Promise.all(additions.map(async ({ id }) => {
    const response = await fetchImpl(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
    if (!response.ok) throw new Error(`Thumbnail for ${id} failed with HTTP ${response.status}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      throw new Error(`Invalid JPEG thumbnail for ${id}`);
    }
    return { id, bytes };
  }));
  for (const { id, bytes } of thumbnails) await writeFile(new URL(`${id}.jpg`, imagesPath), bytes);
  const newVideos = additions.map(({ id, title, publishedAt }) => ({ id, title, publishedAt }));
  await writeFile(dataPath, `${JSON.stringify([...newVideos, ...existing], null, 2)}\n`);
  return newVideos.length;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const playlist = videoPlaylists.find(({ title }) => title === "Tech Riders Talks");
  if (!playlist) throw new Error("Tech Riders Talks playlist not found");
  const added = await syncTalks({
    playlistId: playlist.id,
    dataPath: new URL("../content/tech-riders-talks.json", import.meta.url),
    imagesPath: new URL("../public/images/videos/", import.meta.url),
  });
  console.log(`Tech Riders Talks: ${added} new video(s).`);
}
