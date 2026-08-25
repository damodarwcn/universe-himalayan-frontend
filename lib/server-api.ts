const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://project.webcreationnepal.com/universe-himalayan-backend/public/api";

export interface DestinationItem {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  trips_count?: number;
}

export interface TripFactItem {
  duration?: string;
  difficulty?: string;
  trip_mode?: string;
  max_altitude?: number;
  best_season?: string;
  start_point?: string;
  end_point?: string;
  accommodation?: string;
  meal?: string;
  group_size?: string;
}

export interface TripImageItem {
  id: number;
  image_path: string;
  caption?: string;
  is_primary?: boolean;
}

export interface TripItineraryItem {
  id: number;
  day: number;
  title: string;
  description?: string;
  overnight_at?: string;
  max_altitude?: number;
  trek_duration?: string;
  meals_included?: string;
  images?: Array<{ id: number; image_path: string; caption?: string }>;
}

export interface TripHighlightItem {
  id: number;
  highlight: string;
  sort_order?: number;
}

export interface TripServiceItem {
  id: number;
  service: string;
  sort_order?: number;
}

export interface TripAddonItem {
  id: number;
  name: string;
  description?: string;
  price: number;
  sort_order?: number;
}

export interface TripEssentialItem {
  id: number;
  title: string;
  detail: string;
  sort_order?: number;
}

export interface TripFaqItem {
  id: number;
  question: string;
  answer: string;
  faqCategory?: { id: number; name: string };
}

export interface TripTeamMemberItem {
  id: number;
  name: string;
  designation?: string;
  image?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
}

export interface TripGroupSizeItem {
  id: number;
  name: string;
  min_pax?: number;
  max_pax?: number;
  price?: number;
  pivot?: { price?: number };
}

export interface TripDepartureItem {
  id: number;
  start_date: string;
  end_date: string;
  seats_available: number;
  price_override?: number;
  status: string;
}

export interface TripItem {
  id: number;
  title: string;
  slug: string;
  trip_code?: string;
  default_price: number;
  discount: number;
  ribbon_text?: string;
  short_description?: string;
  is_popular: boolean;
  is_bestselling: boolean;
  featured_image?: string;
  destination?: DestinationItem;
  facts?: TripFactItem;
}

export interface TripDetail extends TripItem {
  trip_overview?: string;
  more_overview?: string;
  trip_briefing?: string;
  map_image?: string;
  map_url?: string;
  yt_vdo_url?: string;
  itinerary_note?: string;
  departure_note?: string;
  min_altitude?: number;
  max_altitude?: number;
  itineraries?: TripItineraryItem[];
  images?: TripImageItem[];
  highlights?: TripHighlightItem[];
  services_include?: TripServiceItem[];
  services_exclude?: TripServiceItem[];
  servicesInclude?: TripServiceItem[];
  servicesExclude?: TripServiceItem[];
  addons?: TripAddonItem[];
  essentials?: TripEssentialItem[];
  faqs?: TripFaqItem[];
  equipments?: Array<{ id: number; name: string; description?: string; icon?: string; image?: string; is_required?: boolean }>;
  testimonials?: TestimonialItem[];
  group_sizes?: TripGroupSizeItem[];
  groupSizes?: TripGroupSizeItem[];
  team_members?: TripTeamMemberItem[];
  teamMembers?: TripTeamMemberItem[];
  departures?: TripDepartureItem[];
  similar_trips?: TripItem[];
  similarTrips?: TripItem[];
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  seo_og_image?: string | null;
}

export interface SliderItem {
  id: number;
  title: string;
  subtitle: string;
  image: string;
  link: string;
  button_text: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  designation: string;
  rating: number;
  message: string;
  profile_pic?: string;
}

export interface ArticleItem {
  id: number;
  title: string;
  slug: string;
  short_description?: string;
  featured_image?: string;
  author_name?: string;
  published_at?: string;
}

export interface MenuItemData {
  id: number;
  label: string;
  url: string;
  target?: string;
  children?: MenuItemData[];
}

export interface SiteSettings {
  site_name?: string;
  site_email?: string;
  site_phone?: string;
  site_secondary_phone?: string;
  site_address?: string;
  site_whatsapp?: string;
  site_description?: string;
  site_logo?: string;
  social_facebook?: string;
  social_instagram?: string;
  social_youtube?: string;
  social_whatsapp?: string;
  [key: string]: string | undefined;
}

export interface HomeData {
  sliders: SliderItem[];
  destinations: DestinationItem[];
  popularTrips: TripItem[];
  featuredTrips: TripItem[];
  testimonials: TestimonialItem[];
  articles: ArticleItem[];
  headerMenu: MenuItemData[];
  settings: SiteSettings;
}

async function fetchFromApi<T>(endpoint: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${BACKEND_URL}${endpoint}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    const json = await res.json();
    return (json.data ?? json) as T;
  } catch (error: unknown) {
    const err = error as { digest?: string; message?: string };
    if (
      err?.digest === "DYNAMIC_SERVER_USAGE" ||
      err?.message?.includes("Dynamic server usage")
    ) {
      throw error;
    }
    console.error(`Error fetching ${endpoint}:`, error);
    return fallback;
  }
}

export async function getHomeData(): Promise<HomeData> {
  const [
    sliders,
    destinations,
    popularTrips,
    activeTrips,
    testimonials,
    articles,
    menuRes,
    settingsRaw,
  ] = await Promise.all([
    fetchFromApi<SliderItem[]>("/sliders/active", []),
    fetchFromApi<DestinationItem[]>("/destinations/active", []),
    fetchFromApi<TripItem[]>("/trips/popular", []),
    fetchFromApi<{ data?: TripItem[] } | TripItem[]>("/trips/active", []),
    fetchFromApi<TestimonialItem[]>("/testimonials/active", []),
    fetchFromApi<{ data?: ArticleItem[] } | ArticleItem[]>("/articles/published", []),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/header", { items: [] }),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const featuredTripsList = Array.isArray(activeTrips)
    ? activeTrips
    : activeTrips?.data || [];

  const articlesList = Array.isArray(articles)
    ? articles
    : articles?.data || [];

  // Normalize settings map from flat or grouped structure
  const settings: SiteSettings = {};
  if (settingsRaw && typeof settingsRaw === "object") {
    Object.entries(settingsRaw).forEach(([k, v]) => {
      if (v && typeof v === "object" && !Array.isArray(v)) {
        if ("value" in v) {
          settings[k] = String((v as { value: unknown }).value ?? "");
        } else {
          // Nested group e.g. branding: { site_logo: "...", site_favicon: "..." }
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

  return {
    sliders: sliders.length ? sliders : [
      {
        id: 1,
        title: "Adventure Beyond the Ordinary",
        subtitle: "Nepal • Trekking • Climbing • Expeditions",
        image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1920&q=90",
        button_text: "Explore Treks",
        link: "/trips",
      }
    ],
    destinations: destinations.length ? destinations : [
      { id: 1, name: "Annapurna Region", slug: "annapurna-region", description: "Iconic Himalayan circuit", image: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80", trips_count: 24 },
      { id: 2, name: "Manaslu Region", slug: "manaslu-region", description: "Wild pristine trek", image: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80", trips_count: 24 },
      { id: 3, name: "Langtang Region", slug: "langtang-region", description: "Valley of Glaciers", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80", trips_count: 24 },
      { id: 4, name: "Everest Region", slug: "everest-region", description: "Roof of the World", image: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=800&q=80", trips_count: 24 },
    ],
    popularTrips: popularTrips.length ? popularTrips : featuredTripsList,
    featuredTrips: featuredTripsList.length ? featuredTripsList : popularTrips,
    testimonials: testimonials.length ? testimonials : [
      {
        id: 1,
        name: "James & Eliza",
        designation: "UK · Manaslu Circuit",
        rating: 5,
        message: "“We felt the Himalayas without ever feeling like tourists. Every step was perfectly organized and deeply memorable.”",
      },
      {
        id: 2,
        name: "Sofia R.",
        designation: "Spain · Annapurna Circuit",
        rating: 5,
        message: "“The kind of journey that stays with you long after you descend. Exceptional guiding and heartfelt hospitality.”",
      },
      {
        id: 3,
        name: "Lena M.",
        designation: "Germany · Everest Base Camp",
        rating: 5,
        message: "“An unforgettable Everest experience from start to finish. Safety and attention to detail were world class.”",
      },
    ],
    articles: articlesList,
    headerMenu: menuRes?.items || [
      { id: 1, label: "Treks", url: "/trips?type=treks" },
      { id: 2, label: "Tours", url: "/trips?type=tours" },
      { id: 3, label: "Expeditions", url: "/trips?type=expeditions" },
      { id: 4, label: "Climbing", url: "/trips?type=climbing" },
      { id: 5, label: "Travel Guide", url: "/blogs" },
      { id: 6, label: "Contact Us", url: "/contact" },
    ],
    settings: {
      site_name: settings.site_name || "Universe Himalayan Treks Pvt. Ltd",
      site_email: settings.site_email || "info@universehimayantrek@gmail.com",
      site_phone: settings.site_phone || "+977 1 4700000",
      site_secondary_phone: settings.site_secondary_phone || "+977 9851000000",
      site_address: settings.site_address || "Kathmandu, Nepal",
      site_whatsapp: settings.site_whatsapp || "+9779844555766",
      ...settings,
    },
  };
}

export async function getGlobalLayoutData(): Promise<{
  settings: SiteSettings;
  headerMenu: MenuItemData[];
  footerMenu?: MenuItemData[];
}> {
  const [menuRes, footerMenuRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/header", { items: [] }),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/footer", { items: [] }),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const settings: SiteSettings = {};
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

  return {
    settings: {
      site_name: settings.site_name || "Universe Himalayan Treks Pvt. Ltd",
      site_email: settings.site_email || "info@universehimayantrek@gmail.com",
      site_phone: settings.site_phone || "+977 1 4700000",
      site_secondary_phone: settings.site_secondary_phone || "+977 9851000000",
      site_address: settings.site_address || "Kathmandu, Nepal",
      site_whatsapp: settings.site_whatsapp || "+9779844555766",
      ...settings,
    },
    headerMenu: menuRes?.items || [
      { id: 1, label: "Treks", url: "/trips?type=treks" },
      { id: 2, label: "Tours", url: "/trips?type=tours" },
      { id: 3, label: "Expeditions", url: "/trips?type=expeditions" },
      { id: 4, label: "Climbing", url: "/trips?type=climbing" },
      { id: 5, label: "Travel Guide", url: "/blogs" },
      { id: 6, label: "Contact Us", url: "/contact" },
    ],
    footerMenu: footerMenuRes?.items || [],
  };
}

export async function getTripBySlug(slug: string): Promise<{
  trip: TripDetail | null;
  settings: SiteSettings;
  headerMenu: MenuItemData[];
}> {
  const [tripRes, menuRes, settingsRaw] = await Promise.all([
    fetchFromApi<TripDetail | { data?: TripDetail }>(`/trips/${slug}`, null as unknown as TripDetail),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/header", { items: [] }),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let trip: TripDetail | null = null;
  if (tripRes) {
    trip = "data" in tripRes && tripRes.data ? tripRes.data : (tripRes as TripDetail);
  }

  // Normalize settings
  const settings: SiteSettings = {};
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

  return {
    trip,
    headerMenu: menuRes?.items || [
      { id: 1, label: "Treks", url: "/trips?type=treks" },
      { id: 2, label: "Tours", url: "/trips?type=tours" },
      { id: 3, label: "Expeditions", url: "/trips?type=expeditions" },
      { id: 4, label: "Climbing", url: "/trips?type=climbing" },
      { id: 5, label: "Travel Guide", url: "/blogs" },
      { id: 6, label: "Contact Us", url: "/contact" },
    ],
    settings: {
      site_name: settings.site_name || "Universe Himalayan Treks Pvt. Ltd",
      site_email: settings.site_email || "info@universehimayantrek@gmail.com",
      site_phone: settings.site_phone || "+977 1 4700000",
      site_secondary_phone: settings.site_secondary_phone || "+977 984-4555766",
      site_address: settings.site_address || "Kathmandu, Nepal",
      site_whatsapp: settings.site_whatsapp || "+9779844555766",
      ...settings,
    },
  };
}

export async function getAllTripsData(params?: {
  search?: string;
  type?: string;
  destination?: string;
}): Promise<{
  trips: TripItem[];
  destinations: DestinationItem[];
  settings: SiteSettings;
}> {
  const [tripsRes, destRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: TripItem[] } | TripItem[]>("/trips/active", []),
    fetchFromApi<DestinationItem[]>("/destinations/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let tripsList: TripItem[] = Array.isArray(tripsRes)
    ? tripsRes
    : tripsRes?.data || [];

  // Filter if params provided
  if (params?.search) {
    const q = params.search.toLowerCase();
    tripsList = tripsList.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.short_description?.toLowerCase().includes(q) ||
        t.destination?.name.toLowerCase().includes(q)
    );
  }

  if (params?.destination) {
    const destSlug = params.destination.toLowerCase();
    tripsList = tripsList.filter(
      (t) => t.destination?.slug?.toLowerCase() === destSlug
    );
  }

  const settings: SiteSettings = {};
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

  return {
    trips: tripsList,
    destinations: Array.isArray(destRes) ? destRes : [],
    settings,
  };
}

export async function getAllDestinationsData(): Promise<{
  destinations: DestinationItem[];
  settings: SiteSettings;
}> {
  const [destRes, settingsRaw] = await Promise.all([
    fetchFromApi<DestinationItem[]>("/destinations/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const settings: SiteSettings = {};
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

  return {
    destinations: Array.isArray(destRes) ? destRes : [],
    settings,
  };
}

export async function getDestinationBySlug(slug: string): Promise<{
  destination: (DestinationItem & { trips?: TripItem[] }) | null;
  settings: SiteSettings;
}> {
  const [destRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: DestinationItem & { trips?: TripItem[] } } | (DestinationItem & { trips?: TripItem[] })>(
      `/destinations/${slug}`,
      null as unknown as DestinationItem & { trips?: TripItem[] }
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let destination: (DestinationItem & { trips?: TripItem[] }) | null = null;
  if (destRes) {
    destination = "data" in destRes && destRes.data ? destRes.data : (destRes as DestinationItem & { trips?: TripItem[] });
  }

  const settings: SiteSettings = {};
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

  return {
    destination,
    settings,
  };
}

