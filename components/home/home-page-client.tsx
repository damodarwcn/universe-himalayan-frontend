"use client";

import { useEffect, useState } from "react";
import { HomeData, SliderItem, DestinationItem, TripItem, TestimonialItem, ArticleItem, SiteSettings } from "@/lib/server-api";
import { api } from "@/lib/api";
import { HeroSection } from "@/components/home/hero-section";
import { WhyUsBar } from "@/components/home/why-us-bar";
import { ExploreTreks } from "@/components/home/explore-treks";
import { ExploreWays } from "@/components/home/explore-ways";
import { AboutExpertise } from "@/components/home/about-expertise";
import { RegionsGrid } from "@/components/home/regions-grid";
import { Testimonials } from "@/components/home/testimonials";
import { MountainCta } from "@/components/home/mountain-cta";
import { TravelStories } from "@/components/home/travel-stories";
import { HomeAnimations } from "@/components/home/home-animations";

interface HomePageClientProps {
  initialData: HomeData;
}

export function HomePageClient({ initialData }: HomePageClientProps) {
  const [data, setData] = useState<HomeData>(initialData);

  useEffect(() => {
    // If SSR data is missing due to server-side 403 block on Vercel, fetch client-side from the browser
    const needsHydration =
      !initialData.popularTrips?.length ||
      !initialData.destinations?.length ||
      !initialData.sliders?.length;

    if (needsHydration) {
      Promise.allSettled([
        api.get<SliderItem[]>("/sliders/active"),
        api.get<DestinationItem[]>("/destinations/active"),
        api.get<TripItem[]>("/trips/popular"),
        api.get<TripItem[]>("/trips/active"),
        api.get<TestimonialItem[]>("/testimonials/active"),
        api.get<ArticleItem[]>("/articles/published"),
        api.get<Record<string, unknown>>("/settings/public"),
      ]).then(([slidersRes, destRes, popRes, actRes, testRes, artRes, setRes]) => {
        const sliders = slidersRes.status === "fulfilled" && Array.isArray(slidersRes.value.data) ? slidersRes.value.data : data.sliders;
        const destinations = destRes.status === "fulfilled" && Array.isArray(destRes.value.data) ? destRes.value.data : data.destinations;
        const popularTrips = popRes.status === "fulfilled" && Array.isArray(popRes.value.data) ? popRes.value.data : data.popularTrips;
        const activeTrips = actRes.status === "fulfilled" && Array.isArray(actRes.value.data) ? actRes.value.data : data.featuredTrips;
        const testimonials = testRes.status === "fulfilled" && Array.isArray(testRes.value.data) ? testRes.value.data : data.testimonials;
        const articles = artRes.status === "fulfilled" && Array.isArray(artRes.value.data) ? artRes.value.data : data.articles;

        const settingsRaw = setRes.status === "fulfilled" ? setRes.value.data : null;
        const settings: SiteSettings = { ...data.settings };
        if (settingsRaw && typeof settingsRaw === "object") {
          Object.entries(settingsRaw).forEach(([k, v]) => {
            if (v && typeof v === "object" && !Array.isArray(v)) {
              if ("value" in v) {
                settings[k] = String((v as { value: unknown }).value ?? "");
              } else {
                Object.entries(v as Record<string, unknown>).forEach(([subK, subV]) => {
                  if (subV && typeof subV === "object" && "value" in subV) {
                    settings[subK] = String((subV as { value: unknown }).value ?? "");
                  } else if (subV !== null && subV !== undefined) {
                    settings[subK] = String(subV);
                  }
                });
              }
            } else if (v !== null && v !== undefined) {
              settings[k] = String(v);
            }
          });
        }

        setData({
          sliders: sliders.length ? sliders : data.sliders,
          destinations: destinations.length ? destinations : data.destinations,
          popularTrips: popularTrips.length ? popularTrips : (activeTrips.length ? activeTrips : data.popularTrips),
          featuredTrips: activeTrips.length ? activeTrips : (popularTrips.length ? popularTrips : data.featuredTrips),
          testimonials: testimonials.length ? testimonials : data.testimonials,
          articles: articles.length ? articles : data.articles,
          headerMenu: data.headerMenu,
          settings,
        });
      });
    }
  }, [initialData]);

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased selection:bg-[#32A85A] selection:text-white">
      <HomeAnimations>
        <main className="w-full">
          {/* 1. Hero Section */}
          <div data-animate="hero">
            <HeroSection sliders={data.sliders} settings={data.settings} />
          </div>

          {/* 2. Why Us Bar (Floating) */}
          <div data-animate="why-us">
            <WhyUsBar settings={data.settings} />
          </div>

          {/* 3. Signature Adventures: Explore Nepal's Treks (4 Tall Cards) */}
          <div data-animate="section-header">
            <ExploreTreks trips={data.popularTrips} settings={data.settings} />
          </div>

          {/* 4. Beyond the Trail: Explore Your Ways (3 Big Discount Cards) */}
          <div data-animate="section-header">
            <ExploreWays trips={data.featuredTrips} settings={data.settings} />
          </div>

          {/* 5. Travel With Confidence: Your Journey, Our Expertise (Blue Banner + Asymmetric Collage) */}
          <AboutExpertise settings={data.settings} />

          {/* 6. Discover the Himalayan Regions (4 Region Cards with Badges) */}
          <div data-animate="section-header">
            <RegionsGrid destinations={data.destinations} settings={data.settings} />
          </div>

          {/* 7. Loved by Travelers Around the World (Review Testimonials + 4.9 Rating) */}
          <div data-animate="section-header">
            <Testimonials testimonials={data.testimonials} />
          </div>

          {/* 8. Where Will the Mountains Take You? (Parallax Image + Talk to an Expert CTA) */}
          <MountainCta settings={data.settings} />

          {/* 9. Travel Stories & Updates: Your Journey (3 Columns Blog Grid) */}
          <div data-animate="section-header">
            <TravelStories articles={data.articles} settings={data.settings} />
          </div>
        </main>
      </HomeAnimations>
    </div>
  );
}
