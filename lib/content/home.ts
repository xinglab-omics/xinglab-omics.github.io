import { publications } from "./publications";
import type { PaperSpotlight } from "./types";

const featuredPapers = [
  {
    title: "Navigating the conjugated metabolome",
    image: "/images/papers/2026_conjugate.png"
  },
  {
    title: "BUDDY: molecular formula discovery via bottom-up MS/MS interrogation",
    image: "/images/papers/2023_buddy.png"
  },
  {
    title: "Reverse spectral search reimagined: a simple but overlooked solution for chimeric spectral annotation",
    image: "/images/papers/2025_reverse_search.png"
  },
  {
    title: "Charting the undiscovered metabolome with synthetic multiplexing implicates ibuprofen-carnitine in myotoxicity",
    image: "/images/papers/2026_multiplex.png"
  }
];

export const featuredPaperSpotlights: PaperSpotlight[] = featuredPapers.map((featuredPaper) => ({
  publication:
    publications.find((publication) => publication.title.toLowerCase() === featuredPaper.title.toLowerCase()) ??
    publications[0],
  image: featuredPaper.image
}));
