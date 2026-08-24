"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface HomeAnimationsProps {
  children: React.ReactNode;
}

export function HomeAnimations({ children }: HomeAnimationsProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current) return;

      // ── Hero Section: subtle parallax + fade-in ──
      const heroEl = containerRef.current.querySelector("[data-animate='hero']");
      if (heroEl) {
        gsap.fromTo(
          heroEl,
          { opacity: 0, scale: 1.05 },
          {
            opacity: 1,
            scale: 1,
            duration: 1.2,
            ease: "power2.out",
          }
        );
      }

      // ── Why Us Bar: slide up ──
      const whyUs = containerRef.current.querySelector("[data-animate='why-us']");
      if (whyUs) {
        gsap.fromTo(
          whyUs,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: whyUs,
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      // ── Section Headers: slide up + fade in ──
      const sectionHeaders = containerRef.current.querySelectorAll(
        "[data-animate='section-header']"
      );
      sectionHeaders.forEach((header) => {
        gsap.fromTo(
          header,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: header,
              start: "top 85%",
              once: true,
            },
          }
        );
      });

      // ── Card grids: staggered fade-in from below ──
      const cardGrids = containerRef.current.querySelectorAll(
        "[data-animate='card-grid']"
      );
      cardGrids.forEach((grid) => {
        const cards = grid.querySelectorAll(":scope > div");
        if (cards.length === 0) return;
        gsap.fromTo(
          cards,
          { opacity: 0, y: 60 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.12,
            scrollTrigger: {
              trigger: grid,
              start: "top 80%",
              once: true,
            },
          }
        );
      });

      // ── About Expertise: split left text + right collage ──
      const aboutLeft = containerRef.current.querySelector(
        "[data-animate='about-left']"
      );
      const aboutRight = containerRef.current.querySelector(
        "[data-animate='about-right']"
      );
      if (aboutLeft) {
        gsap.fromTo(
          aboutLeft,
          { opacity: 0, x: -60 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
              trigger: aboutLeft,
              start: "top 80%",
              once: true,
            },
          }
        );
      }
      if (aboutRight) {
        gsap.fromTo(
          aboutRight,
          { opacity: 0, x: 60 },
          {
            opacity: 1,
            x: 0,
            duration: 0.8,
            delay: 0.15,
            ease: "power3.out",
            scrollTrigger: {
              trigger: aboutRight,
              start: "top 80%",
              once: true,
            },
          }
        );
      }

      // ── Region / Destination cards: stagger ──
      const regionCards = containerRef.current.querySelectorAll(
        "[data-animate='region-card']"
      );
      if (regionCards.length > 0) {
        gsap.fromTo(
          regionCards,
          { opacity: 0, y: 50, scale: 0.95 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: regionCards[0],
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      // ── Testimonials: stagger ──
      const testimonialCards = containerRef.current.querySelectorAll(
        "[data-animate='testimonial']"
      );
      if (testimonialCards.length > 0) {
        gsap.fromTo(
          testimonialCards,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: "power3.out",
            stagger: 0.1,
            scrollTrigger: {
              trigger: testimonialCards[0],
              start: "top 85%",
              once: true,
            },
          }
        );
      }

      // ── Mountain CTA: parallax background ──
      const mountainCta = containerRef.current.querySelector(
        "[data-animate='mountain-cta']"
      );
      if (mountainCta) {
        gsap.fromTo(
          mountainCta,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: mountainCta,
              start: "top 85%",
              once: true,
            },
          }
        );

        const ctaContent = mountainCta.querySelector(
          "[data-animate='cta-content']"
        );
        if (ctaContent) {
          gsap.fromTo(
            ctaContent,
            { opacity: 0, y: 40 },
            {
              opacity: 1,
              y: 0,
              duration: 0.8,
              ease: "power3.out",
              scrollTrigger: {
                trigger: mountainCta,
                start: "top 70%",
                once: true,
              },
            }
          );
        }
      }

      // ── Travel Stories: staggered column reveal ──
      const storyColumns = containerRef.current.querySelectorAll(
        "[data-animate='story-column']"
      );
      if (storyColumns.length > 0) {
        gsap.fromTo(
          storyColumns,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            stagger: 0.15,
            scrollTrigger: {
              trigger: storyColumns[0],
              start: "top 80%",
              once: true,
            },
          }
        );
      }

      // ── Footer: slide up ──
      const footer = containerRef.current.querySelector(
        "[data-animate='footer']"
      );
      if (footer) {
        gsap.fromTo(
          footer,
          { opacity: 0, y: 40 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: footer,
              start: "top 90%",
              once: true,
            },
          }
        );
      }

      // ── Lazy-load: reveal images that enter viewport ──
      const lazyImages = containerRef.current.querySelectorAll(
        "[data-lazy-src]"
      );
      lazyImages.forEach((img) => {
        ScrollTrigger.create({
          trigger: img,
          start: "top 120%",
          once: true,
          onEnter: () => {
            const src = img.getAttribute("data-lazy-src");
            if (src && img instanceof HTMLImageElement) {
              img.src = src;
              img.removeAttribute("data-lazy-src");
            }
          },
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <div ref={containerRef} className="contents">
      {children}
    </div>
  );
}
