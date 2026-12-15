import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Family Trivia",
    short_name: "Trivia",
    description: "Dinner-table trivia for the whole family.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#3a6cf4",
    theme_color: "#3a6cf4",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
