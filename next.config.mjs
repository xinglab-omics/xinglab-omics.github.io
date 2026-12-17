const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  experimental: {
    // Next's Pages Router loads the Critters API, provided by the maintained Beasties fork.
    // Inline the entire minified stylesheet (including @font-face) so every page renders with zero external CSS waterfall.
    optimizeCss: process.env.NODE_ENV === "production" && {
      inlineThreshold: 96 * 1024,
      inlineFonts: false,
      preloadFonts: false
    }
  },
  images: {
    unoptimized: true,
    formats: ["image/avif", "image/webp"]
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath
  }
};

export default nextConfig;
