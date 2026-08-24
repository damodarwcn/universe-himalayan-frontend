import { getHomeData } from "@/lib/server-api";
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

export const dynamic = "force-dynamic";
export const revalidate = 0; // Fresh dynamic data on every request

export default async function HomePage() {
  const data = await getHomeData();

  return (
    <div className="bg-[#F2FAFF] font-saira text-[#172B3A] antialiased selection:bg-[#32A85A] selection:text-white">
      <HomeAnimations>
        <main className="w-full">
          {/* 1. Hero Section */}
          <div data-animate="hero">
            <HeroSection sliders={data.sliders} />
          </div>

          {/* 2. Why Us Bar (Floating) */}
          <div data-animate="why-us">
            <WhyUsBar />
          </div>

          {/* 3. Signature Adventures: Explore Nepal's Treks (4 Tall Cards) */}
          <div data-animate="section-header">
            <ExploreTreks trips={data.popularTrips} />
          </div>

          {/* 4. Beyond the Trail: Explore Your Ways (3 Big Discount Cards) */}
          <div data-animate="section-header">
            <ExploreWays trips={data.featuredTrips} />
          </div>

          {/* 5. Travel With Confidence: Your Journey, Our Expertise (Blue Banner + Asymmetric Collage) */}
          <AboutExpertise />

          {/* 6. Discover the Himalayan Regions (4 Region Cards with Badges) */}
          <div data-animate="section-header">
            <RegionsGrid destinations={data.destinations} />
          </div>

          {/* 7. Loved by Travelers Around the World (Review Testimonials + 4.9 Rating) */}
          <div data-animate="section-header">
            <Testimonials testimonials={data.testimonials} />
          </div>

          {/* 8. Where Will the Mountains Take You? (Parallax Image + Talk to an Expert CTA) */}
          <MountainCta settings={data.settings} />

          {/* 9. Travel Stories & Updates: Your Journey (3 Columns Blog Grid) */}
          <div data-animate="section-header">
            <TravelStories articles={data.articles} />
          </div>
        </main>
      </HomeAnimations>
    </div>
  );
}
