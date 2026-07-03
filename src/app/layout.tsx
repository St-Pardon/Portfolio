import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Onyedikachi Onu — Software & DevOps Engineer",
  description:
    "Backend systems, cloud infrastructure and automation. Follow one request through five years of work.",
  metadataBase: new URL("https://st-pardon.dev"),
  openGraph: {
    title: "Onyedikachi Onu — Software & DevOps Engineer",
    description:
      "Backend systems, cloud infrastructure and automation. Follow one request through five years of work.",
    siteName: "St. Pardon",
    type: "website",
  },
  twitter: {
    card: "summary",
    creator: "@st_Pardon",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
