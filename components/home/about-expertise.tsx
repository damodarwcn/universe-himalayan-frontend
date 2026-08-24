import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

export function AboutExpertise() {
  return (
    <section className="relative w-full bg-[#136CA7] text-white py-12 sm:py-14 overflow-hidden">
      {/* Background mountain silhouette overlay/texture */}
      <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Text Column */}
          <div data-animate="about-left" className="lg:col-span-6 space-y-6">
            <p className="font-saira font-medium text-xs sm:text-[13px] uppercase tracking-[1.6px] text-white/90">
              Travel with confidence
            </p>

            <h2 className="font-clash font-bold text-3xl sm:text-4xl lg:text-[44px] leading-tight text-white tracking-tight">
              Your Journey. Our Expertise.
            </h2>

            <p className="font-saira font-normal text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
              With years of experience in Himalayan travel, our dedicated team of local Sherpas and certified wilderness guides crafts safe, responsible, and truly unforgettable adventures across Nepal’s highest peaks.
            </p>

            <p className="font-saira font-normal text-sm sm:text-base text-white/80 leading-relaxed max-w-xl">
              From tailored itineraries to 24/7 medical &amp; logistical backup, we ensure every detail of your expedition is flawlessly handled so you can focus entirely on the grandeur of the mountains.
            </p>

            <div className="pt-2">
              <Link
                href="/trips"
                className="inline-flex items-center gap-2 px-7 py-3 rounded-full border-2 border-[#4EACEA] hover:bg-white hover:text-[#136CA7] text-white font-saira font-bold text-sm transition-all duration-200 shadow-md group"
              >
                <span>Start your treks</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* Right Image Collage */}
          <div data-animate="about-right" className="lg:col-span-6 relative flex justify-center lg:justify-end">
            <div className="grid grid-cols-2 gap-4 max-w-md lg:max-w-none w-full">
              {/* Left Column of collage */}
              <div className="space-y-4 flex flex-col justify-center">
                <div className="relative h-44 sm:h-56 rounded-[24px] overflow-hidden shadow-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=600&q=80"
                    alt="Himalayan climber"
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="relative h-32 sm:h-40 rounded-[24px] overflow-hidden shadow-xl">
                  <Image
                    src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80"
                    alt="Trekking path"
                    fill
                    sizes="(max-width: 768px) 50vw, 25vw"
                    className="object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
              </div>

              {/* Right Column of collage */}
              <div className="relative h-80 sm:h-[400px] rounded-[24px] overflow-hidden shadow-2xl self-center">
                <Image
                  src="https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80"
                  alt="High altitude lake"
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
