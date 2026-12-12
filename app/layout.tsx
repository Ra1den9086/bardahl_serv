import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BARDAHL · Service Platform",
  description: "Сервисная платформа BARDAHL: очередь, график, масло и статистика.",
  icons: { icon: "/icon.svg" },
  openGraph: {
    title: "BARDAHL · Service Platform",
    description: "Очередь, график мастеров, масло, фотоотчёты и статистика в одной панели.",
    type: "website",
    images: [{ url: "/og.png", width: 1672, height: 941, alt: "BARDAHL Service Platform" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "BARDAHL · Service Platform",
    description: "Очередь, график мастеров, масло, фотоотчёты и статистика в одной панели.",
    images: ["/og.png"],
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}
