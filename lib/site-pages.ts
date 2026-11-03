export interface SitePage {
  label: string;
  path: string;
}

/**
 * Fixed pages that ship with the public site.
 *
 * These are real routes (not CMS pages created in the admin), so they are safe
 * to use as menu targets without a database reference.
 */
export const SITE_PAGES: SitePage[] = [
  { label: "Home", path: "/" },
  { label: "About Us", path: "/about" },
  { label: "All Trips", path: "/trips" },
  { label: "Treks", path: "/trips/type/treks" },
  { label: "Tours", path: "/trips/type/tours" },
  { label: "Expeditions", path: "/trips/type/expeditions" },
  { label: "Climbing", path: "/trips/type/climbing" },
  { label: "Destinations", path: "/destinations" },
  { label: "Activities", path: "/activities" },
  { label: "Travel Guide", path: "/blogs" },
  { label: "Testimonials", path: "/testimonials" },
  { label: "Team / Guides", path: "/team" },
  { label: "Booking", path: "/booking" },
  { label: "Customize Trip", path: "/customize-trip" },
  { label: "Contact Us", path: "/contact" },
  { label: "Legal Documents", path: "/legal-documents" },
  { label: "Wishlist", path: "/wishlist" },
];

export function findSitePageByPath(path?: string | null): SitePage | undefined {
  if (!path) return undefined;
  return SITE_PAGES.find((page) => page.path === path);
}
