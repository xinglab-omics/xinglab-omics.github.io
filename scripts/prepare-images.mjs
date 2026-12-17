import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { optimize as optimizeSvg } from "svgo";

const root = fileURLToPath(new URL("../", import.meta.url));
const publicDir = path.join(root, "public");
const variantsRoot = path.join(publicDir, "image-variants");

const recipes = {
  branding: { widths: [36, 64, 80, 96, 128, 160, 192, 288], format: "png", quality: 90 },
  hero: { widths: [480, 768, 1024, 1280], quality: 84, avifQuality: 56 },
  profiles: { widths: [256, 384, 512], quality: 82, avifQuality: 56 },
  research: { widths: [384, 480, 704, 832, 1024, 1280], quality: 73, avifQuality: 46 },
  papers: { widths: [480, 832, 1024, 1440], quality: 86, avifQuality: 60 },
  news: { widths: [220, 440, 704, 768, 1024, 1440], quality: 83, avifQuality: 50 }
};

const svgFolders = ["branding", "molecules"];
const svgoConfig = {
  multipass: true,
  floatPrecision: 1,
  plugins: [
    { name: "preset-default", params: { overrides: { convertPathData: { floatPrecision: 1 } } } }
  ]
};

const manifest = {};
const activeFiles = new Set();

for (const [folder, recipe] of Object.entries(recipes)) {
  const directory = path.join(publicDir, "images", folder);
  const encoders = recipe.format === "png"
    ? { png: { palette: true, quality: recipe.quality, effort: 8 } }
    : { webp: { quality: recipe.quality, effort: 5, smartSubsample: true } };
  if (recipe.avifQuality) {
    encoders.avif = { quality: recipe.avifQuality, effort: 4, chromaSubsampling: "4:4:4" };
  }
  const filenames = (await readdir(directory)).filter(name => /\.(png|jpe?g|webp|avif)$/i.test(name)).sort();
  for (const filename of filenames) {
    const input = await readFile(path.join(directory, filename));
    const metadata = await sharp(input).metadata();
    const { width, height } = metadata.autoOrient;
    const available = recipe.square ? Math.min(width, height) : width;
    const widths = [...new Set(recipe.widths.map(target => Math.min(target, available)))];
    const hash = createHash("sha256").update(input).update(JSON.stringify(recipe)).digest("hex").slice(0, 12);
    const basename = `${path.parse(filename).name}-${hash}`;
    const prefix = `/image-variants/${folder}/${encodeURIComponent(basename)}`;
    const outputDir = path.join(variantsRoot, folder);
    await mkdir(outputDir, { recursive: true });
    for (const target of widths) {
      const resized = sharp(input)
        .autoOrient()
        .resize({ width: target, height: recipe.square ? target : undefined, fit: "cover" });
      for (const [format, options] of Object.entries(encoders)) {
        const destination = path.join(outputDir, `${basename}-${target}.${format}`);
        activeFiles.add(destination);
        if (existsSync(destination)) continue;
        const temp = `${destination}.${process.pid}.tmp`;
        await resized.clone().toFormat(format, options).toFile(temp);
        await rename(temp, destination);
      }
    }
    manifest[`/images/${folder}/${filename}`] = {
      prefix, widths, width: available, height: recipe.square ? available : height,
      format: recipe.format, avif: Boolean(recipe.avifQuality)
    };
  }
}

// Optimize and content-hash SVGs so they get immutable caching and minimal wire size.
for (const folder of svgFolders) {
  const directory = path.join(publicDir, "images", folder);
  if (!existsSync(directory)) continue;
  const filenames = (await readdir(directory)).filter(name => /\.svg$/i.test(name)).sort();
  if (filenames.length === 0) continue;
  const outputDir = path.join(variantsRoot, folder);
  await mkdir(outputDir, { recursive: true });
  for (const filename of filenames) {
    const raw = await readFile(path.join(directory, filename), "utf8");
    const optimized = optimizeSvg(raw, svgoConfig).data;
    const hash = createHash("sha256").update(optimized).digest("hex").slice(0, 12);
    const basename = `${path.parse(filename).name}-${hash}`;
    const destination = path.join(outputDir, `${basename}.svg`);
    activeFiles.add(destination);
    if (!existsSync(destination)) {
      const temp = `${destination}.${process.pid}.tmp`;
      await writeFile(temp, optimized, "utf8");
      await rename(temp, destination);
    }
    manifest[`/images/${folder}/${filename}`] = {
      url: `/image-variants/${folder}/${encodeURIComponent(basename)}.svg`,
      format: "svg"
    };
  }
}

// Remove stale variant files from earlier builds so out/ stays minimal.
async function pruneStale(dir) {
  if (!existsSync(dir)) return;
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await pruneStale(fullPath);
    } else if (!activeFiles.has(fullPath)) {
      await unlink(fullPath);
    }
  }
}
await pruneStale(variantsRoot);

const manifestPath = path.join(root, "lib", "image-manifest.json");
const json = JSON.stringify(manifest, null, 2) + "\n";
if (await readFile(manifestPath, "utf8").catch(() => "") !== json) {
  const temp = `${manifestPath}.${process.pid}.tmp`;
  await writeFile(temp, json);
  await rename(temp, manifestPath);
}
