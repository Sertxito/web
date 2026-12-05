import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, sep } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { syncTalks } from "../scripts/sync-tech-riders-talks.mjs";

const existing = [{ id: "aaaaaaaaaaa", title: "Existing", publishedAt: "2026-11-30" }];
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
const ids = { latest: "bbbbbbbbbbb", sameDay: "ccccccccccc", older: "ddddddddddd" };
const playlistId = "test-playlist";

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), "talks-sync-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const images = join(root, "images");
  await mkdir(images);
  const dataPath = join(root, "talks.json");
  await writeFile(dataPath, JSON.stringify(existing));
  return {
    playlistId,
    dataPath,
    imagesPath: pathToFileURL(`${images}${sep}`),
    now: new Date("2026-12-07T14:05:00Z"),
  };
}

function page(name, data) {
  return new Response(`<script>var ${name} = ${JSON.stringify(data)};var other = {"value":"ignored"};</script>`);
}

function playlistPage(videoIds) {
  const contents = videoIds.map((id, index) => ({
    lockupViewModel: {
      contentId: id,
      contentType: "LOCKUP_CONTENT_TYPE_VIDEO",
      rendererContext: { commandContext: { onTap: { innertubeCommand: { watchEndpoint: { videoId: id, playlistId, index } } } } },
    },
  }));
  return page("ytInitialData", { contents: { twoColumnBrowseResultsRenderer: { tabs: [
    { tabRenderer: { selected: true, content: { sectionListRenderer: { contents: [{ itemSectionRenderer: { contents } }] } } } },
  ] } } });
}

function videoPage(id, title, publishedAt, overrides = {}) {
  return page("ytInitialPlayerResponse", {
    playabilityStatus: { status: "OK" },
    videoDetails: { videoId: id, title, isPrivate: false },
    microformat: { playerMicroformatRenderer: { publishDate: publishedAt, isUnlisted: false } },
    ...overrides,
  });
}

test("sincroniza los tres primeros vídeos públicos sin duplicar ni consultar vídeos más antiguos", async (t) => {
  const options = await fixture(t);
  const requested = [];
  const fetchImpl = async (input) => {
    const url = new URL(input);
    requested.push(url);
    if (url.hostname === "i.ytimg.com") return new Response(jpeg);
    if (url.pathname === "/playlist") return playlistPage([ids.latest, ids.sameDay, existing[0].id, ids.older]);
    const id = url.searchParams.get("v");
    if (id === ids.latest) return videoPage(id, "New", "2026-12-07T13:00:00Z");
    if (id === ids.sameDay) return videoPage(id, "Same day", "2026-11-30T15:00:00Z");
    throw new Error(`Unexpected video request: ${id}`);
  };
  assert.equal(await syncTalks({ ...options, fetchImpl }), 2);
  assert.deepEqual(JSON.parse(await readFile(options.dataPath, "utf8")), [
    { id: ids.latest, title: "New", publishedAt: "2026-12-07" },
    { id: ids.sameDay, title: "Same day", publishedAt: "2026-11-30" },
    ...existing,
  ]);
  assert.deepEqual(await readFile(new URL(`${ids.latest}.jpg`, options.imagesPath)), jpeg);
  assert.deepEqual(await readFile(new URL(`${ids.sameDay}.jpg`, options.imagesPath)), jpeg);
  assert.equal(requested.filter((url) => url.pathname === "/watch").length, 2);
  assert.equal(await syncTalks({ ...options, fetchImpl }), 0);
});

test("no modifica datos ni imágenes cuando falla la descarga de una miniatura", async (t) => {
  const options = await fixture(t);
  const fetchImpl = async (input) => {
    const url = new URL(input);
    if (url.hostname === "i.ytimg.com") return new Response("not a jpeg");
    if (url.pathname === "/playlist") return playlistPage([ids.latest]);
    return videoPage(ids.latest, "New", "2026-12-07T13:00:00Z");
  };
  await assert.rejects(syncTalks({ ...options, fetchImpl }), /Invalid JPEG/);
  assert.deepEqual(JSON.parse(await readFile(options.dataPath, "utf8")), existing);
  await assert.rejects(readFile(new URL(`${ids.latest}.jpg`, options.imagesPath)), { code: "ENOENT" });
});

test("notifica páginas bloqueadas o formatos inesperados sin cambiar el catálogo", async (t) => {
  const options = await fixture(t);
  await assert.rejects(syncTalks({ ...options, fetchImpl: async () => new Response("", { status: 403 }) }), /YouTube page failed with HTTP 403/);
  await assert.rejects(syncTalks({ ...options, fetchImpl: async () => new Response("<html>Consent</html>") }), /missing ytInitialData/);
  assert.deepEqual(JSON.parse(await readFile(options.dataPath, "utf8")), existing);
});

test("acepta datos públicos codificados como cadena sin ejecutar JavaScript de YouTube", async (t) => {
  const options = await fixture(t);
  const html = await playlistPage([existing[0].id]).text();
  const json = html.slice(html.indexOf(" = ") + 3, html.indexOf(";var other"));
  const encoded = [...json].map((character) => `\\x${character.charCodeAt(0).toString(16).padStart(2, "0")}`).join("");
  const fetchImpl = async () => new Response(`<script>var ytInitialData = '${encoded}';</script>`);
  assert.equal(await syncTalks({ ...options, fetchImpl }), 0);
});

test("no publica vídeos futuros y rechaza metadatos de vídeos no públicos", async (t) => {
  const options = await fixture(t);
  let video = videoPage(ids.latest, "Future", "2026-12-08T10:00:00Z");
  const fetchImpl = async (input) => new URL(input).pathname === "/playlist" ? playlistPage([ids.latest]) : video;
  assert.equal(await syncTalks({ ...options, fetchImpl }), 0);
  video = videoPage(ids.latest, "Private", "2026-12-07T13:00:00Z", { videoDetails: { videoId: ids.latest, title: "Private", isPrivate: true } });
  await assert.rejects(syncTalks({ ...options, fetchImpl }), /Public video metadata is unavailable/);
});
