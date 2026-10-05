const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://project.webcreationnepal.com/universe-himalayan-backend/public/api";

export interface DestinationItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  trips_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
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
  location?: string;
  accommodation?: string;
  max_altitude?: number | string;
  duration?: string;
  meal?: string;
  distance?: string;
  note?: string;
  latitude?: number | string | null;
  longitude?: number | string | null;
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
  sort_order?: number;
  faq_category_id?: number;
  faqCategory?: { id: number; name: string; sort_order?: number; slug?: string };
  faq_category?: { id: number; name: string; sort_order?: number; slug?: string };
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

export interface PageItem {
  id: number;
  title: string;
  slug: string;
  short_description?: string | null;
  content?: string | null;
  hero_image?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

export interface LegalDocumentItem {
  id: number;
  title: string;
  document_image: string;
  is_active?: boolean;
  sort_order?: number;
}

export interface TeamMemberItem {
  id: number;
  name: string;
  designation?: string | null;
  image?: string | null;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
}

export interface CurrencyItem {
  id: number;
  name: string;
  code: string;
  symbol: string;
  exchange_rate: number;
  is_default?: boolean;
  is_active?: boolean;
  sort_order?: number;
}

export interface ActivityPreferenceItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  is_active: boolean;
  sort_order?: number;
}

export interface MegaMenuTripItem {
  id: number;
  title: string;
  slug: string;
  default_price: number;
  discount: number;
  short_description?: string;
  featured_image?: string;
  destination?: { name: string; slug: string };
}

export interface MenuItemData {
  id: number;
  label: string;
  url: string;
  target?: string;
  type?: string;
  mega_config?: {
    mega_type?: "categories" | "trips";
    activity_preference_ids?: number[];
    destination_ids?: number[];
    trip_ids?: number[];
  } | null;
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

function getApiUrl(endpoint: string): string {
  let base = (
    process.env.NEXT_PUBLIC_API_URL ||
    "https://project.webcreationnepal.com/universe-himalayan-backend/public/api"
  ).trim().replace(/\/+$/, "");

  // If base doesn't end with /api, ensure it's not missing
  if (!base.endsWith("/api") && !base.includes("/api/")) {
    base = `${base}/api`;
  }

  const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${base}${cleanEndpoint}`;
}

async function fetchFromApi<T>(endpoint: string, fallback: T): Promise<T> {
  const url = getApiUrl(endpoint);
  try {
    const res = await fetch(url, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      },
    });
    if (!res.ok) {
      console.error(`[API Error] ${res.status} ${res.statusText} fetching ${url}`);
      return fallback;
    }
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
    console.error(`[API Network Error] fetching ${url}:`, error);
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
    sliders: Array.isArray(sliders) ? sliders : [],
    destinations: Array.isArray(destinations)
      ? destinations
      : (destinations as { data?: DestinationItem[] })?.data || [],
    popularTrips: Array.isArray(popularTrips)
      ? popularTrips
      : (popularTrips as { data?: TripItem[] })?.data || featuredTripsList,
    featuredTrips: featuredTripsList.length
      ? featuredTripsList
      : Array.isArray(popularTrips)
      ? popularTrips
      : (popularTrips as { data?: TripItem[] })?.data || [],
    testimonials: Array.isArray(testimonials)
      ? testimonials
      : (testimonials as { data?: TestimonialItem[] })?.data || [],
    articles: articlesList,
    headerMenu: menuRes?.items || [],
    settings,
  };
}

export interface FooterMenus {
  company?: MenuItemData[];
  activities?: MenuItemData[];
  nepalTrekking?: MenuItemData[];
  topSellerTrips?: MenuItemData[];
}

export async function getGlobalLayoutData(): Promise<{
  settings: SiteSettings;
  headerMenu: MenuItemData[];
  footerMenus: FooterMenus;
}> {
  const [menuRes, companyRes, activitiesRes, nepalTrekRes, topSellerRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/header", { items: [] }),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/company", { items: [] }),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/activities", { items: [] }),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/nepal-trekking", { items: [] }),
    fetchFromApi<{ items?: MenuItemData[] }>("/menus/top-seller-trips", { items: [] }),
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
      { id: 5, label: "Destinations", url: "/destinations" },
      { id: 6, label: "Travel Guide", url: "/blogs" },
      { id: 7, label: "Contact Us", url: "/contact" },
    ],
    footerMenus: {
      company: companyRes?.items || [],
      activities: activitiesRes?.items || [],
      nepalTrekking: nepalTrekRes?.items || [],
      topSellerTrips: topSellerRes?.items || [],
    },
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

function normalizeSettingsMap(settingsRaw: Record<string, unknown>): SiteSettings {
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
  return settings;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await fetchFromApi<Record<string, unknown>>("/settings/public", {});
  return normalizeSettingsMap(raw);
}

export async function getCmsPage(slug: string): Promise<PageItem | null> {
  const [pageRes] = await Promise.all([
    fetchFromApi<PageItem | { data?: PageItem } | null>(
      `/pages/slug/${slug}`,
      null as unknown as PageItem
    ),
  ]);
  if (!pageRes) return null;
  const page = "data" in pageRes && pageRes.data ? pageRes.data : (pageRes as PageItem);
  return page || null;
}

export async function getAboutData(): Promise<{
  page: PageItem | null;
  teamMembers: TeamMemberItem[];
  settings: SiteSettings;
}> {
  const [pageRes, teamRes, settingsRaw] = await Promise.all([
    fetchFromApi<PageItem | { data?: PageItem } | null>("/pages/slug/about", null as unknown as PageItem),
    fetchFromApi<{ data?: TeamMemberItem[] } | TeamMemberItem[]>("/team-members/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let page: PageItem | null = null;
  if (pageRes) {
    page = "data" in pageRes && pageRes.data ? pageRes.data : (pageRes as PageItem);
  }

  return {
    page,
    teamMembers: Array.isArray(teamRes) ? teamRes : (teamRes as { data?: TeamMemberItem[] })?.data || [],
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getLegalDocumentsData(): Promise<{
  documents: LegalDocumentItem[];
  page: PageItem | null;
  settings: SiteSettings;
}> {
  const [docRes, pageRes, settingsRaw] = await Promise.all([
    fetchFromApi<LegalDocumentItem[]>("/legal-documents/active", []),
    fetchFromApi<PageItem | { data?: PageItem } | null>(
      "/pages/slug/legal-documents",
      null as unknown as PageItem
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let page: PageItem | null = null;
  if (pageRes) {
    page = "data" in pageRes && pageRes.data ? pageRes.data : (pageRes as PageItem);
  }

  return {
    documents: Array.isArray(docRes) ? docRes : [],
    page,
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getAllTestimonialsPageData(): Promise<{
  testimonials: TestimonialItem[];
  settings: SiteSettings;
}> {
  const [testimonials, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: TestimonialItem[] } | TestimonialItem[]>("/testimonials/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  return {
    testimonials: Array.isArray(testimonials)
      ? testimonials
      : (testimonials as { data?: TestimonialItem[] })?.data || [],
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getActiveCurrencies(): Promise<CurrencyItem[]> {
  const res = await fetchFromApi<CurrencyItem[]>("/currencies/active", []);
  const list = Array.isArray(res) ? res : [];
  if (list.length > 0) return list;
  return [
    {
      id: 1,
      name: "US Dollar",
      code: "USD",
      symbol: "$",
      exchange_rate: 1,
      is_default: true,
      is_active: true,
      sort_order: 0,
    },
  ];
}

export async function getBookingData(): Promise<{
  trips: TripItem[];
  settings: SiteSettings;
}> {
  const [tripsRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: TripItem[] } | TripItem[]>("/trips/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const tripsList = Array.isArray(tripsRes) ? tripsRes : tripsRes?.data || [];

  return {
    trips: tripsList,
    settings: normalizeSettingsMap(settingsRaw),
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

