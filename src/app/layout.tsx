import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { SmoothScroll } from "@/components/layout/SmoothScroll";
import { SupportProtocol } from "@/components/SupportProtocol";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#05070B" },
    { media: "(prefers-color-scheme: light)", color: "#F4F7FC" },
  ],
};

export const metadata: Metadata = {
  title: "Siddharth R Kaulagi | Industrial Engineering & 3D Supply Chain Systems",
  description:
    "Portfolio of Siddharth R Kaulagi — 2026 B.E. Industrial Engineering & Management Graduate from BMSCE Bengaluru. Interactive 3D digital twins, end-to-end supply chain systems, procurement, Lean Six Sigma, and AI-assisted platforms.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark light" />
      </head>
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} antialiased`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
          disableTransitionOnChange
        >
          <SmoothScroll />
          <SupportProtocol />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
