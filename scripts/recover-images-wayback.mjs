import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createHash } from "node:crypto";

const WORKDIR = process.cwd();
const NEXT_DATA_DIR = path.join(WORKDIR, "recovery", "next-data");
const OUTPUT_DIR = path.join(WORKDIR, "recovery", "images-wayback");
const MANIFEST_FILE = path.join(OUTPUT_DIR, "manifest.json");

const WAYBACK_CDX = "https://web.archive.org/cdx/search/cdx";
const WAYBACK_WEB = "https://web.archive.org/web";
const CONCURRENCY = 8;

function stripUrlTracking(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.searchParams.has("strip")) {
      u.searchParams.delete("strip");
    }
    if (u.searchParams.has("lossy")) {
      u.searchParams.delete("lossy");
    }
    if (u.searchParams.has("quality")) {
      u.searchParams.delete("quality");
    }
    if (u.searchParams.has("webp")) {
      u.searchParams.delete("webp");
    }
    if (u.searchParams.has("avif")) {
      u.searchParams.delete("avif");
    }
    if (u.searchParams.has("sharp")) {
      u.searchParams.delete("sharp");
    }
    if (u.searchParams.has("ssl")) {
      u.searchParams.delete("ssl");
    }
    if (u.searchParams.has("w")) {
      u.searchParams.delete("w");
    }
    if (u.searchParams.has("h")) {
      u.searchParams.delete("h");
    }
    if (u.searchParams.has("resize")) {
      u.searchParams.delete("resize");
    }
    if (u.searchParams.has("zoom")) {
      u.searchParams.delete("zoom");
    }
    return u.toString();
  } catch {
    return rawUrl;
  }
}

function extractUrlsFromHtml(html) {
  const urls = new Set();
  const regex = /https?:\/\/[^\s"'<>]+/g;
  for (const match of html.matchAll(regex)) {
    const candidate = match[0];
    if (
      /\.(?:jpg|jpeg|png|webp|gif|avif|svg)(?:\?|$)/i.test(candidate) ||
      candidate.includes("/wp-content/uploads/")
    ) {
      urls.add(candidate.replace(/&amp;/g, "&"));
    }
  }
  return urls;
}

function likelyImage(url) {
  return (
    /\.(?:jpg|jpeg|png|webp|gif|avif|svg)(?:\?|$)/i.test(url) ||
    url.includes("/wp-content/uploads/")
  );
}

function extensionFromUrl(url) {
  try {
    const pathname = new URL(url).pathname.toLowerCase();
    const ext = path.extname(pathname);
    if (ext && ext.length <= 5) return ext;
  } catch {
    // ignore
  }
  return ".bin";
}

function removeDimensionSuffix(url) {
  try {
    const u = new URL(url);
    u.pathname = u.pathname.replace(/-\d{2,4}x\d{2,4}(?=\.[a-zA-Z0-9]+$)/, "");
    return u.toString();
  } catch {
    return url;
  }
}

function safeBaseName(url) {
  const hash = createHash("sha1").update(url).digest("hex").slice(0, 12);
  try {
    const pathname = new URL(url).pathname;
    const base = path.basename(pathname, path.extname(pathname)) || "image";
    return `${base.replace(/[^a-zA-Z0-9_-]/g, "_")}_${hash}`;
  } catch {
    return `image_${hash}`;
  }
}

async function fetchJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return null;
    }
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchBinary(url, timeoutMs = 12000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function waybackSnapshot(originalUrl) {
  const query = new URL(WAYBACK_CDX);
  query.searchParams.set("url", originalUrl);
  query.searchParams.set("output", "json");
  query.searchParams.set("fl", "timestamp,original,statuscode,mimetype");
  query.searchParams.set("filter", "statuscode:200");
  query.searchParams.set("limit", "1");
  query.searchParams.set("from", "2022");
  query.searchParams.set("to", "2026");
  query.searchParams.set("sort", "reverse");

  const data = await fetchJson(query.toString());
  if (!Array.isArray(data) || data.length < 2) {
    return null;
  }
  const row = data[1];
  if (!Array.isArray(row) || row.length < 2) {
    return null;
  }
  const [timestamp, original] = row;
  if (!timestamp || !original) return null;
  return `${WAYBACK_WEB}/${timestamp}if_/${original}`;
}

async function collectImageUrls() {
  const files = await readdir(NEXT_DATA_DIR);
  const urls = new Set();

  for (const fileName of files.filter((f) => f.endsWith(".json"))) {
    const fullPath = path.join(NEXT_DATA_DIR, fileName);
    const raw = await readFile(fullPath, "utf8");
    const data = JSON.parse(raw);
    const pageProps = data?.props?.pageProps || {};

    const maybePosts = [];
    if (pageProps.post) maybePosts.push(pageProps.post);
    for (const edge of pageProps.posts?.edges || []) {
      if (edge?.node) maybePosts.push(edge.node);
    }

    for (const post of maybePosts) {
      const featured = post?.featuredImage?.node?.sourceUrl;
      if (featured && likelyImage(featured)) {
        urls.add(featured);
      }

      const content = post?.content || "";
      for (const found of extractUrlsFromHtml(content)) {
        if (likelyImage(found)) {
          urls.add(found);
        }
      }
    }
  }

  return [...urls];
}

async function main() {
  await mkdir(OUTPUT_DIR, { recursive: true });
  const imageUrls = await collectImageUrls();
  const results = [];
  const snapshotCache = new Map();

  console.log(`Found ${imageUrls.length} unique image URLs.`);

  async function resolveSnapshot(candidate) {
    if (snapshotCache.has(candidate)) {
      return snapshotCache.get(candidate);
    }
    const snapshot = await waybackSnapshot(candidate);
    snapshotCache.set(candidate, snapshot);
    return snapshot;
  }

  async function processOne(original) {
    const normalized = stripUrlTracking(original);
    const noDimensions = removeDimensionSuffix(normalized);
    const candidates = [...new Set([original, normalized, noDimensions])];
    let recovered = null;
    let tried = [];

    for (const candidate of candidates) {
      const snapshot = await resolveSnapshot(candidate);
      tried.push({ candidate, snapshot });
      if (!snapshot) continue;
      const bytes = await fetchBinary(snapshot);
      if (!bytes || bytes.length === 0) continue;
      recovered = { snapshot, bytes, sourceCandidate: candidate };
      break;
    }

    const entry = {
      originalUrl: original,
      normalizedUrl: normalized,
      ok: false,
      file: null,
      size: 0,
      snapshotUrl: null,
      sourceCandidate: null,
      attempts: tried
    };

    if (recovered) {
      const base = safeBaseName(original);
      const ext = extensionFromUrl(original);
      const outFile = path.join(OUTPUT_DIR, `${base}${ext}`);
      await writeFile(outFile, recovered.bytes);

      entry.ok = true;
      entry.file = path.relative(WORKDIR, outFile);
      entry.size = recovered.bytes.length;
      entry.snapshotUrl = recovered.snapshot;
      entry.sourceCandidate = recovered.sourceCandidate;
      console.log(`Recovered image: ${original}`);
    } else {
      console.log(`Missing image: ${original}`);
    }

    return entry;
  }

  for (let i = 0; i < imageUrls.length; i += CONCURRENCY) {
    const batch = imageUrls.slice(i, i + CONCURRENCY);
    const batchResults = await Promise.all(batch.map((url) => processOne(url)));
    results.push(...batchResults);
  }

  await writeFile(MANIFEST_FILE, JSON.stringify(results, null, 2), "utf8");

  const success = results.filter((r) => r.ok).length;
  const failed = results.length - success;
  console.log(`Done. Recovered ${success}/${results.length}. Missing ${failed}.`);
  console.log(`Manifest: ${path.relative(WORKDIR, MANIFEST_FILE)}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
