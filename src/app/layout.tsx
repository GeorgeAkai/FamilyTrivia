import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

const fredoka = Fredoka({ variable: "--font-fredoka", subsets: ["latin"], weight: ["500", "600", "700"] });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin"], weight: ["600", "700", "800"] });

export const metadata: Metadata = {
  title: "Family Trivia",
  description: "Fun dinner-table trivia for the whole family: flip cards and a competition mode.",
  applicationName: "Family Trivia",
  appleWebApp: { capable: true, title: "Family Trivia", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }, { url: "/icon-192.png", sizes: "192x192" }],
    apple: "/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#3a6cf4",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${fredoka.variable} ${nunito.variable} antialiased`}>
      <body className="min-h-dvh">
        {/* soft floating background blobs */}
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -left-24 -top-24 size-80 animate-blob rounded-full bg-white/15 blur-2xl" />
          <div className="absolute -right-28 top-1/3 size-96 animate-blob rounded-full bg-[#ff8fb1]/20 blur-3xl [animation-delay:-5s]" />
          <div className="absolute -bottom-32 left-1/4 size-96 animate-blob rounded-full bg-[#a78bfa]/25 blur-3xl [animation-delay:-9s]" />
        </div>
        <div className="mx-auto min-h-dvh max-w-md">{children}</div>
        <ServiceWorker />
      </body>
    </html>
  );
}
