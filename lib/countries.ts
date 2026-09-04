export interface CountryEntry {
  iso2: string;
  name: string;
  /** International dial code including the leading + */
  dial: string;
}

/** Convert an ISO 3166-1 alpha-2 code to its emoji flag. */
export function flagFromIso2(iso2: string): string {
  if (!iso2 || iso2.length !== 2) return "";
  const A = 0x1f1e6;
  return String.fromCodePoint(
    ...iso2
      .toUpperCase()
      .split("")
      .map((ch) => A + ch.charCodeAt(0) - "A".charCodeAt(0))
  );
}

/**
 * Curated list of countries (name, ISO2, dial code). Used for both the
 * lead-traveler country dropdown and the phone dial-code dropdown.
 */
export const COUNTRIES: CountryEntry[] = [
  { iso2: "NP", name: "Nepal", dial: "+977" },
  { iso2: "US", name: "United States", dial: "+1" },
  { iso2: "CA", name: "Canada", dial: "+1" },
  { iso2: "GB", name: "United Kingdom", dial: "+44" },
  { iso2: "AU", name: "Australia", dial: "+61" },
  { iso2: "NZ", name: "New Zealand", dial: "+64" },
  { iso2: "IN", name: "India", dial: "+91" },
  { iso2: "CN", name: "China", dial: "+86" },
  { iso2: "JP", name: "Japan", dial: "+81" },
  { iso2: "KR", name: "South Korea", dial: "+82" },
  { iso2: "SG", name: "Singapore", dial: "+65" },
  { iso2: "MY", name: "Malaysia", dial: "+60" },
  { iso2: "TH", name: "Thailand", dial: "+66" },
  { iso2: "PH", name: "Philippines", dial: "+63" },
  { iso2: "ID", name: "Indonesia", dial: "+62" },
  { iso2: "VN", name: "Vietnam", dial: "+84" },
  { iso2: "HK", name: "Hong Kong", dial: "+852" },
  { iso2: "TW", name: "Taiwan", dial: "+886" },
  { iso2: "PK", name: "Pakistan", dial: "+92" },
  { iso2: "BD", name: "Bangladesh", dial: "+880" },
  { iso2: "LK", name: "Sri Lanka", dial: "+94" },
  { iso2: "AE", name: "United Arab Emirates", dial: "+971" },
  { iso2: "SA", name: "Saudi Arabia", dial: "+966" },
  { iso2: "QA", name: "Qatar", dial: "+974" },
  { iso2: "KW", name: "Kuwait", dial: "+965" },
  { iso2: "OM", name: "Oman", dial: "+968" },
  { iso2: "BH", name: "Bahrain", dial: "+973" },
  { iso2: "IL", name: "Israel", dial: "+972" },
  { iso2: "TR", name: "Turkey", dial: "+90" },
  { iso2: "DE", name: "Germany", dial: "+49" },
  { iso2: "FR", name: "France", dial: "+33" },
  { iso2: "IT", name: "Italy", dial: "+39" },
  { iso2: "ES", name: "Spain", dial: "+34" },
  { iso2: "PT", name: "Portugal", dial: "+351" },
  { iso2: "NL", name: "Netherlands", dial: "+31" },
  { iso2: "BE", name: "Belgium", dial: "+32" },
  { iso2: "CH", name: "Switzerland", dial: "+41" },
  { iso2: "AT", name: "Austria", dial: "+43" },
  { iso2: "SE", name: "Sweden", dial: "+46" },
  { iso2: "NO", name: "Norway", dial: "+47" },
  { iso2: "DK", name: "Denmark", dial: "+45" },
  { iso2: "FI", name: "Finland", dial: "+358" },
  { iso2: "IS", name: "Iceland", dial: "+354" },
  { iso2: "IE", name: "Ireland", dial: "+353" },
  { iso2: "PL", name: "Poland", dial: "+48" },
  { iso2: "CZ", name: "Czechia", dial: "+420" },
  { iso2: "GR", name: "Greece", dial: "+30" },
  { iso2: "RU", name: "Russia", dial: "+7" },
  { iso2: "UA", name: "Ukraine", dial: "+380" },
  { iso2: "RO", name: "Romania", dial: "+40" },
  { iso2: "HU", name: "Hungary", dial: "+36" },
  { iso2: "HR", name: "Croatia", dial: "+385" },
  { iso2: "RS", name: "Serbia", dial: "+381" },
  { iso2: "ZA", name: "South Africa", dial: "+27" },
  { iso2: "EG", name: "Egypt", dial: "+20" },
  { iso2: "MA", name: "Morocco", dial: "+212" },
  { iso2: "KE", name: "Kenya", dial: "+254" },
  { iso2: "TZ", name: "Tanzania", dial: "+255" },
  { iso2: "ET", name: "Ethiopia", dial: "+251" },
  { iso2: "NG", name: "Nigeria", dial: "+234" },
  { iso2: "GH", name: "Ghana", dial: "+233" },
  { iso2: "UG", name: "Uganda", dial: "+256" },
  { iso2: "RW", name: "Rwanda", dial: "+250" },
  { iso2: "MU", name: "Mauritius", dial: "+230" },
  { iso2: "BR", name: "Brazil", dial: "+55" },
  { iso2: "MX", name: "Mexico", dial: "+52" },
  { iso2: "AR", name: "Argentina", dial: "+54" },
  { iso2: "CL", name: "Chile", dial: "+56" },
  { iso2: "CO", name: "Colombia", dial: "+57" },
  { iso2: "PE", name: "Peru", dial: "+51" },
  { iso2: "EC", name: "Ecuador", dial: "+593" },
  { iso2: "BO", name: "Bolivia", dial: "+591" },
];

/**
 * Phone dial-code options grouped per code (e.g. +1 shows USA / Canada).
 * Each carries the flag of its primary country for display.
 */
export interface DialCodeOption {
  code: string;
  label: string;
  flag: string;
}

export const DIAL_CODE_OPTIONS: DialCodeOption[] = (() => {
  const grouped = new Map<string, CountryEntry[]>();
  for (const c of COUNTRIES) {
    const list = grouped.get(c.dial) || [];
    list.push(c);
    grouped.set(c.dial, list);
  }
  return Array.from(grouped.entries()).map(([code, list]) => ({
    code,
    label: `${code} ${list.map((c) => c.name).join(" / ")}`,
    flag: flagFromIso2(list[0].iso2),
  }));
})();
