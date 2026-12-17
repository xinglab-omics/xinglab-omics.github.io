import Document, { Head, Html, Main, NextScript } from "next/document";
import { withBasePath } from "@/lib/site-paths";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const swPath = withBasePath("/sw.js");
const swScope = basePath ? `${basePath}/` : "/";

const speculationRules = JSON.stringify({
  prefetch: [
    {
      source: "document",
      where: {
        and: [
          { href_matches: `${basePath}/*` },
          { not: { href_matches: `${basePath}/resources/*` } },
          { not: { href_matches: `${basePath}/image-variants/*` } },
          { not: { href_matches: `${basePath}/images/*` } },
          { not: { selector_matches: "[download]" } }
        ]
      },
      eagerness: "moderate"
    }
  ]
});

const registerSwScript = `if("serviceWorker"in navigator&&location.protocol==="https:")window.addEventListener("load",()=>{navigator.serviceWorker.register(${JSON.stringify(swPath)},{scope:${JSON.stringify(swScope)}}).catch(()=>{})},{once:true});`;

export default class SiteDocument extends Document {
  render() {
    const language = this.props.__NEXT_DATA__.page.endsWith("/zh") ? "zh-CN" : "en";

    return (
      <Html lang={language} data-scroll-behavior="smooth">
        <Head />
        <body className="min-h-screen bg-paper text-ink antialiased">
          <Main />
          <NextScript />
          <script
            type="speculationrules"
            dangerouslySetInnerHTML={{ __html: speculationRules }}
          />
          <script dangerouslySetInnerHTML={{ __html: registerSwScript }} />
        </body>
      </Html>
    );
  }
}
