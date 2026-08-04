#!/usr/bin/env bun

import { mkdir, rename, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const WORKER_URL = "https://rincones-img.danielangelfidel.workers.dev/";
const TIMEOUT_MS = 120_000;

const TAG_SCENES = {
  destinos:
    "an iconic Mexican beach or city destination, with a strong sense of place and natural atmosphere",
  nomadas:
    "a refined remote-work space or independent cafe in Mexico, with a laptop-free, calm working atmosphere",
  visas:
    "an elegant airport setting with generic travel documents and luggage, with no readable details or branding",
  cultura:
    "distinctive Mexican architecture or a vibrant traditional market, rich in authentic materials and color",
  alojamiento:
    "a warm, welcoming Mexican apartment interior with thoughtful local design and natural light",
  gastronomia:
    "beautifully presented Mexican food in an authentic dining setting, emphasizing texture, color, and regional ingredients",
};

function buildPrompt(title, tag) {
  const scene = TAG_SCENES[tag];
  if (!scene) {
    throw new Error(
      `Unsupported tag "${tag}". Expected one of: ${Object.keys(TAG_SCENES).join(", ")}`,
    );
  }

  return [
    "Create a photorealistic 16:9 travel photograph in the editorial style of a premium travel magazine.",
    `Subject inspiration: "${title}".`,
    `Depict ${scene}.`,
    "Reflect the title's topic through landscape, weather, objects, colors, and atmosphere, but keep the scene a generic destination image rather than a literal news illustration.",
    "Natural light, realistic colors, cinematic yet credible composition, high detail, documentary travel photography.",
    "No identifiable people, no faces, no logos, no brands, no text, no lettering, no signs with readable words, and no watermarks.",
  ].join(" ");
}

function parseInput(raw) {
  if (!raw) {
    throw new Error("Missing JSON input argument");
  }

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    throw new Error("Input must be valid JSON");
  }

  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Input must be a JSON object");
  }

  const slug = typeof input.slug === "string" ? input.slug.trim() : "";
  const title = typeof input.title === "string" ? input.title.trim() : "";
  const tag = typeof input.tag === "string" ? input.tag.trim().toLowerCase() : "";

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error("slug must contain only lowercase letters, numbers, and hyphens");
  }
  if (!title) throw new Error("title is required");
  if (!tag) throw new Error("tag is required");

  return { slug, title, tag };
}

function isJpeg(buffer) {
  return (
    buffer.length >= 4 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[buffer.length - 2] === 0xff &&
    buffer[buffer.length - 1] === 0xd9
  );
}

async function loadSharp() {
  try {
    return (await import("sharp")).default;
  } catch (error) {
    if (error?.code === "ERR_MODULE_NOT_FOUND") return null;
    throw error;
  }
}

async function generate() {
  const { slug, title, tag } = parseInput(process.argv[2]);
  const prompt = buildPrompt(title, tag);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let response;
  try {
    response = await fetch(WORKER_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error(`Image request timed out after ${TIMEOUT_MS / 1000}s`);
    }
    throw new Error(`Image request failed: ${error?.message ?? error}`);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`Image worker returned HTTP ${response.status}`);
  }

  const source = Buffer.from(await response.arrayBuffer());
  if (!isJpeg(source)) {
    throw new Error("Image worker response is not a valid JPEG");
  }

  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const outputDir = path.resolve(scriptDir, "../public/images/news");
  const outputPath = path.join(outputDir, `${slug}.jpg`);
  const temporaryPath = `${outputPath}.${process.pid}.tmp`;
  await mkdir(outputDir, { recursive: true });

  try {
    const sharp = await loadSharp();
    if (sharp) {
      await sharp(source)
        .resize({ width: 1200, withoutEnlargement: true })
        .jpeg({ quality: 82 })
        .toFile(temporaryPath);
    } else {
      await writeFile(temporaryPath, source);
    }

    await rename(temporaryPath, outputPath);
  } catch (error) {
    await rm(temporaryPath, { force: true });
    throw error;
  }

  return outputPath;
}

try {
  const outputPath = await generate();
  console.log(`GENERATED ${outputPath}`);
} catch (error) {
  const message = String(error?.message ?? error).replaceAll(/\s+/g, " ").trim();
  console.log(`ERROR ${message}`);
  process.exitCode = 1;
}
