import type { Metadata } from "next";
import Link from "next/link";
import {
  Phone,
  Mail,
  MapPin,
  MessageCircle,
  Clock3,
  Globe,
  Camera,
  Play,
  Home,
  type LucideIcon,
} from "lucide-react";
import { getSiteSettings } from "@/lib/server-api";
import { ContactForm } from "@/components/pages/contact-form";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Contact Us | Universe Himalayan Treks",
  description:
    "Get in touch with Universe Himalayan Treks for trekking, tour and expedition enquiries in Nepal.",
};

function cleanPhone(phone?: string): string {
  return (phone || "").replace(/\D/g, "") || "9779851000000";
}

interface ContactLine {
  text: string;
  href?: string;
}

export default async function ContactPage() {
  const settings = await getSiteSettings();

  const contactCards: Array<{
    icon: typeof Phone;
    label: string;
    lines: ContactLine[];
    sub?: string;
  }> = [
    {
      icon: Phone,
      label: "Call Us",
      lines: [
        { text: settings.site_phone || "+977 1 4700000", href: `tel:${settings.site_phone || "+977 1 4700000"}` },
      ],
      sub: settings.site_secondary_phone ? settings.site_secondary_phone : undefined,
    },
    {
      icon: Mail,
      label: "Email Us",
      lines: [
        {
          text: settings.site_email || "info@universehimalayantreks.com",
          href: `mailto:${settings.site_email || "info@universehimalayantreks.com"}`,
        },
      ],
    },
    {
      icon: MapPin,
      label: "Visit Us",
      lines: [{ text: settings.site_address || "Kathmandu, Nepal" }],
    },
    {
      icon: MessageCircle,
      label: "WhatsApp",
      lines: [
        {
          text: settings.site_whatsapp || "+977 984-4555766",
          href: `https://wa.me/${cleanPhone(settings.site_whatsapp)}`,
        },
      ],
    },
  ];

  const socials: Array<{ href: string; icon: LucideIcon; label: string }> = [
    { href: settings.social_facebook || "", icon: Globe, label: "Facebook" },
    { href: settings.social_instagram || "", icon: Camera, label: "Instagram" },
    { href: settings.social_youtube || "", icon: Play, label: "YouTube" },
  ].filter((s) => s.href);

  return (
    <div className="bg-[#F2FAFF] font-poppins text-[#172B3A] antialiased min-h-screen">
      {/* Page header: breadcrumb (left) + heading only (matches About page) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-xs text-[#5D7180] mb-3"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 hover:text-[#0F5A8F] transition-colors"
          >
            <Home className="w-3.5 h-3.5" />
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <span className="font-semibold text-[#173B50]">Contact Us</span>
        </nav>

        <h1 className="font-clash font-bold text-xl sm:text-2xl lg:text-3xl text-[#172B3A] tracking-tight">
          Contact Us
        </h1>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2 sm:pt-3 pb-12 sm:pb-16">
        {/* Contact info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {contactCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="bg-white border border-[#E1EFF9] rounded p-6 text-center hover:shadow-lg transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-[#DFF9FF] border border-[#9FEAFF] flex items-center justify-center mx-auto mb-4">
                  <Icon className="w-6 h-6 text-[#173B50]" />
                </div>
                <h3 className="font-poppins font-bold text-sm text-[#173B50] uppercase tracking-wide">
                  {card.label}
                </h3>
                {card.lines.map((line, idx) =>
                  line.href ? (
                    <a
                      key={idx}
                      href={line.href}
                      target={line.href.startsWith("http") ? "_blank" : undefined}
                      rel={line.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      className="block text-[13px] text-[#5D7180] mt-2 hover:text-[#0F5A8F] break-words transition-colors"
                    >
                      {line.text}
                    </a>
                  ) : (
                    <p key={idx} className="block text-[13px] text-[#5D7180] mt-2 break-words">
                      {line.text}
                    </p>
                  )
                )}
                {card.sub && (
                  <p className="text-[13px] text-[#5D7180] mt-1">{card.sub}</p>
                )}
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
          {/* Form */}
          <div className="lg:col-span-3">
            <ContactForm />
          </div>

          {/* Side info */}
          <aside className="lg:col-span-2 space-y-5">
            <div className="bg-[#073B63] rounded p-6 sm:p-7 text-white space-y-5">
              <div className="flex items-center gap-2.5">
                <Clock3 className="w-5 h-5 text-emerald-300" />
                <h3 className="font-clash font-bold text-lg">Office Hours</h3>
              </div>
              <div className="space-y-2 text-sm text-white/85">
                <p className="flex justify-between border-b border-white/10 pb-2">
                  <span>Sunday – Friday</span>
                  <span className="font-semibold">9:00 AM – 6:00 PM</span>
                </p>
                <p className="flex justify-between">
                  <span>Saturday</span>
                  <span className="font-semibold">Closed</span>
                </p>
              </div>
              <p className="text-xs text-white/70 leading-relaxed pt-2">
                We reply to WhatsApp and email enquiries even outside office hours.
              </p>
            </div>

            {socials.length > 0 && (
              <div className="bg-white border border-[#E1EFF9] rounded p-6 sm:p-7 space-y-4">
                <h3 className="font-clash font-bold text-lg text-[#172B3A]">Follow Our Adventures</h3>
                <div className="flex items-center gap-3">
                  {socials.map((s) => {
                    const Icon = s.icon;
                    return (
                      <Link
                        key={s.label}
                        href={s.href || "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.label}                      className="w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-[#173B50] hover:bg-[#DFF9FF] hover:border-[#9FEAFF] transition-all"
                    >
                        <Icon className="w-5 h-5" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded border border-[#E8F3EC] bg-[#F4FBF7] p-6 text-sm text-[#33536C] leading-relaxed">
              <p className="font-bold text-[#173B50] mb-1.5">Prefer a quick chat?</p>
              Message us on WhatsApp and one of our trip experts will reply within a few hours.
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
