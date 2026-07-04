import type { Metadata } from "next";
import { Archivo, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@/components/analytics";
import { ThemeSwitcher } from "@/components/theme-switcher";
import "./globals.css";

/** Restores the saved theme before first paint so there is no flash. */
const themeInitScript = `(function(){try{var t=localStorage.getItem("st-pardon-theme");if(t&&["amber","green","paper","glacier"].indexOf(t)>-1){document.documentElement.setAttribute("data-theme",t)}}catch(e){}})();`;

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
    <html lang="en" data-theme="amber" suppressHydrationWarning>
      <body
        className={`${archivo.variable} ${plexSans.variable} ${plexMono.variable} antialiased`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {children}
        <ThemeSwitcher />
        <Analytics />
      </body>
    </html>
  );
}
