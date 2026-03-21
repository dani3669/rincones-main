import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const WORKDIR = process.cwd();
const SOURCE_SITEMAP = path.join(WORKDIR, "public", "sitemap-0.xml");
const OUTPUT_DIR = path.join(WORKDIR, "recovery");
const HTML_DIR = path.join(OUTPUT_DIR, "html");
const NEXT_DATA_DIR = path.join(OUTPUT_DIR, "next-data");

const SOURCE_HOST = "https://rinconesmexicanos.mx";
const TARGET_HOST = "https://rincones.pages.dev";

function sanitizePathname(pathname) {
  if (!pathname || pathname === "/") return "index";
  return pathname.replace(/^\/+/, "").replace(/\/+$/, "").replace(/\//g, "__");
}

function extractLocs(xml) {
  const matches = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)];
  return matches.map((m) => m[1]).filter(Boolean);
}

function extractNextData(html) {
  const match = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/
  );
  if (!match) return null;
  try {
    return JSON.parse(match[1]);
  } catch {
    return null;
  }
}

async function fetchWithTimeout(url, timeoutMs = 30000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function main() {
  const xml = await readFile(SOURCE_SITEMAP, "utf8");
  const urls = extractLocs(xml).filter((u) => u.startsWith(SOURCE_HOST));

  await mkdir(HTML_DIR, { recursive: true });
  await mkdir(NEXT_DATA_DIR, { recursive: true });

  const manifest = [];

  for (const originalUrl of urls) {
    const mirroredUrl = originalUrl.replace(SOURCE_HOST, TARGET_HOST);
    const pathname = new URL(originalUrl).pathname;
    const slug = sanitizePathname(pathname);
    const htmlFile = path.join(HTML_DIR, `${slug}.html`);
    const dataFile = path.join(NEXT_DATA_DIR, `${slug}.json`);

    const entry = {
      originalUrl,
      mirroredUrl,
      slug,
      ok: false,
      status: null,
      htmlFile: path.relative(WORKDIR, htmlFile),
      nextDataFile: path.relative(WORKDIR, dataFile),
      error: null
    };

    try {
      const res = await fetchWithTimeout(mirroredUrl);
      entry.status = res.status;
      if (!res.ok) {
        entry.error = `HTTP ${res.status}`;
        manifest.push(entry);
        continue;
      }

      const html = await res.text();
      await writeFile(htmlFile, html, "utf8");

      const nextData = extractNextData(html);
      if (nextData) {
        await writeFile(dataFile, JSON.stringify(nextData, null, 2), "utf8");
      }

      entry.ok = true;
      manifest.push(entry);
      console.log(`Recovered: ${mirroredUrl}`);
    } catch (error) {
      entry.error = error instanceof Error ? error.message : String(error);
      manifest.push(entry);
      console.error(`Failed: ${mirroredUrl} -> ${entry.error}`);
    }
  }

  const manifestFile = path.join(OUTPUT_DIR, "manifest.json");
  await writeFile(manifestFile, JSON.stringify(manifest, null, 2), "utf8");

  const stats = {
    total: manifest.length,
    success: manifest.filter((m) => m.ok).length,
    failed: manifest.filter((m) => !m.ok).length
  };
  console.log(`Done. ${stats.success}/${stats.total} pages recovered.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
