const BACKEND_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.universehimalayan.com/api";

export interface DestinationItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  trips_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  seo_og_image?: string | null;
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
  min_size?: number;
  max_size?: number;
  sort_order?: number;
  price?: number | string;
  pivot?: {
    trip_id?: number;
    group_size_id?: number;
    price?: number | string;
  };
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
  activity_preferences?: ActivityPreferenceItem[];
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
  views_count?: number;
  article_category?: { id: number; name: string; slug?: string } | null;
}

export interface ArticleDetail extends ArticleItem {
  content?: string | null;
  author_email?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
}

export interface ArticleCategoryItem {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  image?: string | null;
  articles_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  seo_og_image?: string | null;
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
  slug?: string;
  designation?: string | null;
  bio?: string | null;
  image?: string | null;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  social_links?: Record<string, string> | Array<{ platform?: string; url?: string }> | null;
  is_active?: boolean;
  sort_order?: number;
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
  trips_count?: number;
  seo_title?: string | null;
  seo_description?: string | null;
  seo_keywords?: string | null;
  seo_og_image?: string | null;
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
    mega_type?: "categories" | "trips" | "activities";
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
  site_favicon?: string;
  site_favicon_32?: string;
  site_icon_192?: string;
  site_apple_icon?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  seo_canonical_base?: string;
  seo_robots?: string;
  seo_noindex?: string;
  seo_og_image?: string;
  seo_og_default_image?: string;
  seo_og_trip_image?: string;
  seo_og_blog_image?: string;
  seo_og_page_image?: string;
  seo_og_locale?: string;
  seo_twitter_card?: string;
  seo_twitter_site?: string;
  seo_google_verification?: string;
  seo_bing_verification?: string;
  seo_robots_txt?: string;
  seo_robots_custom?: string;
  google_analytics_id?: string;
  schema_enabled?: string;
  schema_org_type?: string;
  schema_org_name?: string;
  schema_org_legal_name?: string;
  schema_org_logo?: string;
  schema_org_description?: string;
  schema_org_phone?: string;
  schema_org_email?: string;
  schema_org_price_range?: string;
  schema_org_founding_year?: string;
  schema_org_lat?: string;
  schema_org_lng?: string;
  schema_org_rating_value?: string;
  schema_org_review_count?: string;
  schema_same_as?: string;
  schema_search_action?: string;
  schema_breadcrumbs?: string;
  schema_product_enabled?: string;
  schema_product_brand?: string;
  schema_product_currency?: string;
  schema_product_availability?: string;
  schema_product_condition?: string;
  schema_product_include_rating?: string;
  schema_product_valid_days?: string;
  schema_article_enabled?: string;
  schema_address_street?: string;
  schema_address_city?: string;
  schema_address_region?: string;
  schema_address_postal?: string;
  schema_address_country?: string;
  llms_enabled?: string;
  llms_summary?: string;
  llms_sections?: string;
  llms_extra_md?: string;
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
    "https://api.universehimalayan.com/api"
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
      { id: 1, label: "Treks", url: "/trips/type/treks" },
      { id: 2, label: "Tours", url: "/trips/type/tours" },
      { id: 3, label: "Expeditions", url: "/trips/type/expeditions" },
      { id: 4, label: "Climbing", url: "/trips/type/climbing" },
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
      { id: 1, label: "Treks", url: "/trips/type/treks" },
      { id: 2, label: "Tours", url: "/trips/type/tours" },
      { id: 3, label: "Expeditions", url: "/trips/type/expeditions" },
      { id: 4, label: "Climbing", url: "/trips/type/climbing" },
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
  activity?: string;
  activity_preference_id?: string;
}): Promise<{
  trips: TripItem[];
  destinations: DestinationItem[];
  settings: SiteSettings;
}> {
  const query = new URLSearchParams();
  query.set("per_page", "100");
  query.set("with", "activityPreferences");
  if (params?.activity) {
    query.set("activity", params.activity);
  }
  if (params?.activity_preference_id) {
    query.set("activity_preference_id", params.activity_preference_id);
  }
  if (params?.destination) {
    query.set("destination", params.destination);
  }
  if (params?.search) {
    query.set("search", params.search);
  }

  const tripsEndpoint = `/trips/active?${query.toString()}`;
  const [tripsRes, destRes, settingsRaw] = await Promise.all([
    // Fetch active trips. The server-side TripRepository filters by activity when
    // the `activity` query param is passed, so we include it here for the
    // activity detail pages to show the correct trips.
    fetchFromApi<{ data?: TripItem[] } | TripItem[]>(tripsEndpoint, []),
    fetchFromApi<DestinationItem[]>("/destinations/active", []),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  let tripsList = Array.isArray(tripsRes)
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

  if (params?.activity) {
    const actSlug = params.activity.toLowerCase();
    const filtered = tripsList.filter((t) => {
      const prefs = t.activity_preferences || (t as any).activityPreferences || [];
      return prefs.some(
        (a: any) =>
          a.slug?.toLowerCase() === actSlug ||
          String(a.id) === actSlug ||
          a.name?.toLowerCase() === actSlug
      );
    });
    if (filtered.length > 0 || tripsList.length === 0) {
      tripsList = filtered;
    }
  }

  if (params?.activity_preference_id) {
    const actId = String(params.activity_preference_id);
    const filtered = tripsList.filter((t) => {
      const prefs = t.activity_preferences || (t as any).activityPreferences || [];
      return prefs.some((a: any) => String(a.id) === actId);
    });
    if (filtered.length > 0 || tripsList.length === 0) {
      tripsList = filtered;
    }
  }

  if (params?.type) {
    const typeMap: Record<string, string[]> = {
      treks: ["trek", "treks", "trekking"],
      tours: ["tour", "tours"],
      expeditions: ["expedition", "expeditions"],
      climbing: ["climbing", "climb", "peak climbing"],
      hiking: ["hiking", "hike"],
      adventure: ["adventure", "adventure sports"],
    };
    const keywords = typeMap[params.type.toLowerCase()] || [params.type.toLowerCase()];
    tripsList = tripsList.filter((t) => {
      const title = (t.title || "").toLowerCase();
      const desc = (t.short_description || "").toLowerCase();
      return keywords.some((kw) => title.includes(kw) || desc.includes(kw));
    });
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

export async function getTeamPageData(): Promise<{
  members: TeamMemberItem[];
  settings: SiteSettings;
}> {
  const [teamRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: TeamMemberItem[] } | TeamMemberItem[]>(
      "/team-members/active?per_page=100",
      []
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  return {
    members: Array.isArray(teamRes) ? teamRes : (teamRes as { data?: TeamMemberItem[] })?.data || [],
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getTeamMemberData(slug: string): Promise<{
  member: TeamMemberItem | null;
  otherMembers: TeamMemberItem[];
  settings: SiteSettings;
}> {
  const [memberRes, teamRes, settingsRaw] = await Promise.all([
    fetchFromApi<TeamMemberItem | { data?: TeamMemberItem } | null>(
      `/team-members/slug/${slug}`,
      null as unknown as TeamMemberItem
    ),
    fetchFromApi<{ data?: TeamMemberItem[] } | TeamMemberItem[]>(
      "/team-members/active?per_page=100",
      []
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const member = memberRes
    ? "data" in memberRes && memberRes.data
      ? memberRes.data
      : (memberRes as TeamMemberItem)
    : null;

  const members = Array.isArray(teamRes)
    ? teamRes
    : (teamRes as { data?: TeamMemberItem[] })?.data || [];

  return {
    member: member || null,
    otherMembers: members.filter((m) => m.slug !== slug).slice(0, 4),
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

export async function getActivityBySlug(slug: string): Promise<{
  activity: ActivityPreferenceItem | null;
}> {
  const activityRes = await fetchFromApi<
    { data?: ActivityPreferenceItem } | ActivityPreferenceItem
  >(`/activity-preferences/slug/${slug}`, null as unknown as ActivityPreferenceItem);

  const activity = activityRes
    ? "data" in activityRes && activityRes.data
      ? activityRes.data
      : (activityRes as ActivityPreferenceItem)
    : null;

  return { activity: activity || null };
}

export async function getAllActivitiesData(): Promise<{
  activities: ActivityPreferenceItem[];
  settings: SiteSettings;
}> {
  const [activitiesRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: ActivityPreferenceItem[] } | ActivityPreferenceItem[]>(
      "/activity-preferences/active?per_page=100",
      []
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  return {
    activities: Array.isArray(activitiesRes)
      ? activitiesRes
      : (activitiesRes as { data?: ActivityPreferenceItem[] })?.data || [],
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getActivityPageData(slug: string): Promise<{
  activity: (ActivityPreferenceItem & { trips?: TripItem[] }) | null;
  settings: SiteSettings;
}> {
  const { activity } = await getActivityBySlug(slug);
  const { trips } = await getAllTripsData({ activity: slug });

  const activityTrips = (activity as any)?.trips;
  const resolvedTrips =
    trips && trips.length > 0
      ? trips
      : Array.isArray(activityTrips)
      ? activityTrips
      : [];

  return {
    activity: activity ? { ...activity, trips: resolvedTrips } : null,
    settings: await getSiteSettings(),
  };
}

export async function getBlogListingData(): Promise<{
  articles: ArticleItem[];
  categories: ArticleCategoryItem[];
  settings: SiteSettings;
}> {
  const [articlesRes, categoriesRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: ArticleItem[] } | ArticleItem[]>("/articles/published?per_page=60", []),
    fetchFromApi<{ data?: ArticleCategoryItem[] } | ArticleCategoryItem[]>(
      "/article-categories/active?per_page=100",
      []
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  return {
    articles: Array.isArray(articlesRes)
      ? articlesRes
      : (articlesRes as { data?: ArticleItem[] })?.data || [],
    categories: Array.isArray(categoriesRes)
      ? categoriesRes
      : (categoriesRes as { data?: ArticleCategoryItem[] })?.data || [],
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getBlogCategoryData(slug: string): Promise<{
  category: ArticleCategoryItem | null;
  articles: ArticleItem[];
  categories: ArticleCategoryItem[];
  settings: SiteSettings;
}> {
  const [categoryRes, categoriesRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: ArticleCategoryItem } | ArticleCategoryItem>(
      "/article-categories/slug/" + encodeURIComponent(slug),
      null as unknown as ArticleCategoryItem
    ),
    fetchFromApi<{ data?: ArticleCategoryItem[] } | ArticleCategoryItem[]>(
      "/article-categories/active?per_page=100",
      []
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const category = categoryRes
    ? "data" in categoryRes && categoryRes.data
      ? categoryRes.data
      : (categoryRes as ArticleCategoryItem)
    : null;

  const categories = Array.isArray(categoriesRes)
    ? categoriesRes
    : (categoriesRes as { data?: ArticleCategoryItem[] })?.data || [];

  let articles: ArticleItem[] = [];
  if (category?.id) {
    const articlesRes = await fetchFromApi<{ data?: ArticleItem[] } | ArticleItem[]>(
      `/articles/published?per_page=60&article_category_id=${category.id}`,
      []
    );
    articles = Array.isArray(articlesRes)
      ? articlesRes
      : (articlesRes as { data?: ArticleItem[] })?.data || [];
  }

  return {
    category: category || null,
    articles,
    categories,
    settings: normalizeSettingsMap(settingsRaw),
  };
}

export async function getArticleBySlug(slug: string): Promise<{
  article: ArticleDetail | null;
  related: ArticleItem[];
  settings: SiteSettings;
}> {
  const [articleRes, settingsRaw] = await Promise.all([
    fetchFromApi<{ data?: ArticleDetail } | ArticleDetail>(
      `/articles/slug/${encodeURIComponent(slug)}`,
      null as unknown as ArticleDetail
    ),
    fetchFromApi<Record<string, unknown>>("/settings/public", {}),
  ]);

  const article = articleRes
    ? "data" in articleRes && articleRes.data
      ? articleRes.data
      : (articleRes as ArticleDetail)
    : null;

  let related: ArticleItem[] = [];
  if (article?.article_category?.id) {
    const relatedRes = await fetchFromApi<{ data?: ArticleItem[] } | ArticleItem[]>(
      `/articles/published?per_page=4&article_category_id=${article.article_category.id}`,
      []
    );
    related = (Array.isArray(relatedRes)
      ? relatedRes
      : (relatedRes as { data?: ArticleItem[] })?.data || []
    )
      .filter((a) => a.slug !== article.slug)
      .slice(0, 3);
  }

  return {
    article: article || null,
    related,
    settings: normalizeSettingsMap(settingsRaw),
  };
}

