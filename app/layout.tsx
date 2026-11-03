import type { Metadata } from "next";
import { Inter, Poppins, Geist, Geist_Mono, Roboto } from "next/font/google";
import { AuthProvider } from "@/lib/auth-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import { getGlobalLayoutData } from "@/lib/server-api";
import { PublicShell } from "@/components/layout/public-shell";
import { Toaster } from "sonner";
import { buildOrganizationSchema, buildSeo, buildWebsiteSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";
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

export async function generateMetadata(): Promise<Metadata> {
  const { settings } = await getGlobalLayoutData();
  const siteName = settings.site_name || "Universe Himalayan Treks";
  const seo = buildSeo(settings, {
    title: settings.seo_title || `${siteName} | Adventure Beyond the Ordinary`,
    description:
      settings.seo_description ||
      "Specialized in Himalayan Trekking, Peak Climbing, and Tailor-Made Expeditions across Nepal.",
    path: "/",
  });

  return {
    ...seo,
    title: {
      default: (seo.title as string) || siteName,
      template: `%s`,
    },
    applicationName: siteName,
    manifest: "/manifest.webmanifest",
  };
}

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const layoutData = await getGlobalLayoutData();
  const globalSchema = [
    buildOrganizationSchema(layoutData.settings),
    buildWebsiteSchema(layoutData.settings),
  ].filter(Boolean);
  const analyticsId = layoutData.settings.google_analytics_id;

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
        <JsonLd data={globalSchema} />
        {analyticsId && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${analyticsId}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${analyticsId}');`,
              }}
            />
          </>
        )}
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
