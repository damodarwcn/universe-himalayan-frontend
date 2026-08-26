import type { Metadata } from "next";
import { Inter, Poppins, Geist, Geist_Mono, Roboto } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import { getGlobalLayoutData } from "@/lib/server-api";
import { PublicShell } from "@/components/layout/public-shell";
import { Toaster } from "sonner";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "Universe Himalayan Treks | Adventure Beyond the Ordinary",
  description: "Specialized in Himalayan Trekking, Peak Climbing, and Tailor-Made Expeditions across Nepal.",
  icons: {
    icon: "https://universehimalayantreks.com/storage/1774959073_logo.png",
  },
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const layoutData = await getGlobalLayoutData();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${geistSans.variable} ${geistMono.variable} ${roboto.variable}`}
    >
      <head>
        {/* Clash Display from Fontshare */}
        <link
          href="https://api.fontshare.com/v2/css?f[]=clash-display@400,500,600,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-white text-gray-900 antialiased font-[family-name:var(--font-inter)]">
        <AuthProvider>
          <WishlistProvider>
            <PublicShell
              settings={layoutData.settings}
              headerMenu={layoutData.headerMenu}
              footerMenus={layoutData.footerMenus}
            >
              {children}
            </PublicShell>
            <Toaster position="top-right" richColors />
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
