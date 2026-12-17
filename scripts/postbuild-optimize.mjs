import { existsSync } from "node:fs";
import { readdir, readFile, rm, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { brotliCompressSync, gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../", import.meta.url));
const outDir = path.join(root, "out");
const manifestPath = path.join(root, "lib", "image-manifest.json");

async function walkFiles(dir, predicate) {
  const results = [];
  if (!existsSync(dir)) return results;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await walkFiles(full, predicate)));
    } else if (!predicate || predicate(full)) {
      results.push(full);
    }
  }
  return results;
}

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const htmlFiles = (await walkFiles(outDir, (f) => f.endsWith(".html"))).sort();

let optimizedPages = 0;
let stylesheetLinksRemaining = 0;
let externalScriptsRemaining = 0;
const htmlContents = [];

for (const file of htmlFiles) {
  let html = await readFile(file, "utf8");

  // 1. Remove Next.js self-preconnect stub that adds zero benefit.
  html = html.replace(/<link data-next-font="size-adjust" rel="preconnect" href="\/" crossorigin="anonymous">/g, "");

  // 2. Discover exact content-hashed font URLs from the inlined <style> block.
  const styleMatch = html.match(/<style>([\s\S]*?)<\/style>/);
  const styleText = styleMatch ? styleMatch[1] : "";
  const findFont = (exactPrefix) => {
    const m = styleText.match(new RegExp(`url\\(([^)]*/${escapeRegExp(exactPrefix)}[^/)]*\\.woff2)\\)`));
    return m ? m[1].replace(/^["']|["']$/g, "") : null;
  };

  const fontPreloads = [];
  for (const prefix of ["dm-sans-latin.", "newsreader-latin."]) {
    const href = findFont(prefix);
    if (href) {
      fontPreloads.push(`<link rel="preload" href="${href}" as="font" type="font/woff2" crossorigin>`);
    }
  }
  // Preload tiny (~1.3 KB) italic '&' subset only on pages using italic display text.
  const htmlWithoutStyle = html.replace(/<style>[\s\S]*?<\/style>/g, "");
  if (/\bitalic\b/.test(htmlWithoutStyle)) {
    const ampHref = findFont("newsreader-italic-amp.");
    if (ampHref) {
      fontPreloads.push(`<link rel="preload" href="${ampHref}" as="font" type="font/woff2" crossorigin>`);
    }
  }

  // 3. Extract React 19 <link rel="preload" as="image" ...> tags emitted inside <body>.
  // Keep only the true high-priority LCP image preload and hoist it into <head> ahead of <style>.
  const bodyIdx = html.indexOf("<body");
  const lcpPreloads = [];
  if (bodyIdx !== -1) {
    let headPart = html.slice(0, bodyIdx);
    let bodyPart = html.slice(bodyIdx);
    bodyPart = bodyPart.replace(/<link\s+rel="preload"\s+as="image"[^>]*>/gi, (tag) => {
      if (/fetchpriority="high"/i.test(tag)) {
        lcpPreloads.push(tag);
      }
      return "";
    });
    const hoisted = [...lcpPreloads, ...fontPreloads].join("");
    if (hoisted) {
      const styleTagIdx = headPart.indexOf("<style>");
      if (styleTagIdx !== -1) {
        headPart = headPart.slice(0, styleTagIdx) + hoisted + headPart.slice(styleTagIdx);
      } else {
        headPart = headPart.replace("</head>", `${hoisted}</head>`);
      }
    }
    html = headPart + bodyPart;
  }

  await writeFile(file, html, "utf8");
  htmlContents.push(html);
  optimizedPages++;

  const rel = path.relative(outDir, file);
  const raw = Buffer.byteLength(html);
  const gz = gzipSync(html).length;
  const br = brotliCompressSync(html).length;
  const cssLinks = (html.match(/<link[^>]*rel="stylesheet"[^>]*>/gi) || []).length;
  const extScripts = (html.match(/<script[^>]*\bsrc=/gi) || []).length;
  stylesheetLinksRemaining += cssLinks;
  externalScriptsRemaining += extScripts;

  if (!rel.startsWith("_not-found")) {
    console.log(
      `[postbuild] ${rel.padEnd(36)} raw=${(raw / 1024).toFixed(1).padStart(5)}KB  gz=${(gz / 1024).toFixed(1).padStart(4)}KB  br=${(br / 1024).toFixed(1).padStart(4)}KB  cssLinks=${cssLinks}  extJS=${extScripts}`
    );
  }
}

const allHtmlText = htmlContents.join("\n");

// 4. Prune unused raw raster source images from out/images/ (all pages serve /image-variants/).
// Raw sources remain intact in public/images/ for day-to-day content editing.
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
let prunedImages = 0;
let prunedImageBytes = 0;
for (const [assetPath, entry] of Object.entries(manifest)) {
  if (!("prefix" in entry)) continue;
  if (allHtmlText.includes(assetPath)) continue;
  const outFile = path.join(outDir, assetPath.replace(/^\//, ""));
  if (existsSync(outFile)) {
    const info = await stat(outFile);
    await unlink(outFile);
    prunedImages++;
    prunedImageBytes += info.size;
  }
}

// 5. Prune unreferenced JS/CSS chunks from out/_next/static/ when zero HTML pages reference them.
let prunedBundleBytes = 0;
if (stylesheetLinksRemaining === 0 && externalScriptsRemaining === 0) {
  const chunksDir = path.join(outDir, "_next", "static", "chunks");
  for (const chunkFile of await walkFiles(chunksDir)) {
    const relUrl = "/" + path.relative(outDir, chunkFile).split(path.sep).join("/");
    if (allHtmlText.includes(relUrl)) continue;
    const info = await stat(chunkFile);
    await unlink(chunkFile);
    prunedBundleBytes += info.size;
  }
  // Also remove empty directories under out/_next/static
  const staticDir = path.join(outDir, "_next", "static");
  for (const entry of await readdir(staticDir, { withFileTypes: true })) {
    if (entry.isDirectory() && entry.name !== "media") {
      const subDir = path.join(staticDir, entry.name);
      const subFiles = await walkFiles(subDir);
      const anyReferenced = subFiles.some((f) =>
        allHtmlText.includes("/" + path.relative(outDir, f).split(path.sep).join("/"))
      );
      if (!anyReferenced) {
        for (const f of subFiles) {
          prunedBundleBytes += (await stat(f)).size;
        }
        await rm(subDir, { recursive: true, force: true });
      }
    }
  }
}

// Compute final out/ size
const allOutFiles = await walkFiles(outDir);
let totalOutBytes = 0;
for (const f of allOutFiles) {
  totalOutBytes += (await stat(f)).size;
}

console.log(
  `[postbuild] Optimized ${optimizedPages} HTML pages (external CSS links=${stylesheetLinksRemaining}, external JS=${externalScriptsRemaining}).`
);
console.log(
  `[postbuild] Pruned ${prunedImages} unused raw raster images (${(prunedImageBytes / 1024 / 1024).toFixed(2)} MB) and unused JS/CSS bundles (${(prunedBundleBytes / 1024 / 1024).toFixed(2)} MB). Final out/ size: ${(totalOutBytes / 1024 / 1024).toFixed(2)} MB.`
);
