"use client";

import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ImageUpload } from "@/components/admin/image-upload";
import { Plus, Save, Trash2 } from "lucide-react";

interface SeoTabProps {
  settings: Record<string, string>;
  updateSetting: (key: string, value: string) => void;
  onSave: () => void;
  isSaving: boolean;
}

interface LlmsSection {
  heading: string;
  body: string;
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
      {hint && <p className="text-xs text-gray-500">{hint}</p>}
    </div>
  );
}

function SwitchRow({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 py-2">
      <div>
        <Label className="cursor-pointer">{label}</Label>
        {hint && <p className="text-xs text-gray-500">{hint}</p>}
      </div>
      <Switch checked={checked} onCheckedChange={onChange} />
    </div>
  );
}

export function SettingsSeoTab({ settings, updateSetting, onSave, isSaving }: SeoTabProps) {
  const llmsSections = useMemo<LlmsSection[]>(() => {
    try {
      const parsed = JSON.parse(settings.llms_sections || "[]");
      return Array.isArray(parsed) ? (parsed as LlmsSection[]) : [];
    } catch {
      return [];
    }
  }, [settings.llms_sections]);

  const setLlmsSections = (sections: LlmsSection[]) => {
    updateSetting("llms_sections", JSON.stringify(sections));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Meta Defaults</CardTitle>
          <CardDescription>
            Used when a page, trip or article has no SEO fields of its own.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Field label="Default Meta Title">
            <Input
              value={settings.seo_title || ""}
              onChange={(e) => updateSetting("seo_title", e.target.value)}
              placeholder="SEO title"
            />
          </Field>
          <Field label="Default Meta Description">
            <Textarea
              value={settings.seo_description || ""}
              onChange={(e) => updateSetting("seo_description", e.target.value)}
              placeholder="SEO description"
              rows={3}
            />
          </Field>
          <Field label="Default Meta Keywords" hint="Comma separated.">
            <Input
              value={settings.seo_keywords || ""}
              onChange={(e) => updateSetting("seo_keywords", e.target.value)}
              placeholder="keyword1, keyword2"
            />
          </Field>
          <Field
            label="Canonical Base URL"
            hint="Full site URL used for canonicals, sitemap and schema. No trailing slash."
          >
            <Input
              value={settings.seo_canonical_base || ""}
              onChange={(e) => updateSetting("seo_canonical_base", e.target.value)}
              placeholder="https://universehimalayantreks.com"
            />
          </Field>
          <Field label="Google Analytics ID">
            <Input
              value={settings.google_analytics_id || ""}
              onChange={(e) => updateSetting("google_analytics_id", e.target.value)}
              placeholder="G-XXXXXXXXXX"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Google Search Console Verification">
              <Input
                value={settings.seo_google_verification || ""}
                onChange={(e) => updateSetting("seo_google_verification", e.target.value)}
                placeholder="verification token"
              />
            </Field>
            <Field label="Bing Verification (msvalidate.01)">
              <Input
                value={settings.seo_bing_verification || ""}
                onChange={(e) => updateSetting("seo_bing_verification", e.target.value)}
                placeholder="verification token"
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Indexing & robots.txt</CardTitle>
          <CardDescription>Control how search engines crawl the site.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <SwitchRow
            label="Discourage search engines (noindex)"
            hint="Adds noindex to every page and disallows crawling in robots.txt."
            checked={settings.seo_noindex === "true"}
            onChange={(c) => updateSetting("seo_noindex", String(c))}
          />
          <SwitchRow
            label="Use custom robots.txt"
            hint="Serve the custom content below instead of the generated rules."
            checked={settings.seo_robots_custom === "true"}
            onChange={(c) => updateSetting("seo_robots_custom", String(c))}
          />
          <Field
            label="robots.txt content"
            hint="Generated rules always include the sitemap when custom content is off."
          >
            <Textarea
              value={settings.seo_robots_txt || ""}
              onChange={(e) => updateSetting("seo_robots_txt", e.target.value)}
              rows={7}
              className="font-mono text-xs"
              placeholder={"User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: https://example.com/sitemap.xml"}
            />
          </Field>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Social Sharing (Open Graph / X)</CardTitle>
          <CardDescription>
            Fallback images and card settings for shared links. Trips, articles and pages keep
            their own images first.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <ImageUpload
              label="Default OG image"
              value={settings.seo_og_image}
              onChange={(url) => updateSetting("seo_og_image", url || "")}
            />
            <ImageUpload
              label="OG fallback — trips"
              value={settings.seo_og_trip_image}
              onChange={(url) => updateSetting("seo_og_trip_image", url || "")}
            />
            <ImageUpload
              label="OG fallback — articles"
              value={settings.seo_og_blog_image}
              onChange={(url) => updateSetting("seo_og_blog_image", url || "")}
            />
            <ImageUpload
              label="OG fallback — other pages"
              value={settings.seo_og_page_image}
              onChange={(url) => updateSetting("seo_og_page_image", url || "")}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="X / Twitter card">
              <Select
                value={settings.seo_twitter_card || "summary_large_image"}
                onValueChange={(v) => updateSetting("seo_twitter_card", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="summary_large_image">summary_large_image</SelectItem>
                  <SelectItem value="summary">summary</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="X / Twitter @site">
              <Input
                value={settings.seo_twitter_site || ""}
                onChange={(e) => updateSetting("seo_twitter_site", e.target.value)}
                placeholder="@handle"
              />
            </Field>
            <Field label="Open Graph locale">
              <Input
                value={settings.seo_og_locale || "en_US"}
                onChange={(e) => updateSetting("seo_og_locale", e.target.value)}
                placeholder="en_US"
              />
            </Field>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Favicons & App Icons</CardTitle>
          <CardDescription>
            Uploaded icons are injected in the site head and web app manifest. Fallback is the
            logo.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-6">
            <ImageUpload
              square
              label="Favicon (32×32)"
              value={settings.site_favicon_32}
              onChange={(url) => updateSetting("site_favicon_32", url || "")}
            />
            <ImageUpload
              square
              label="Favicon (original)"
              value={settings.site_favicon}
              onChange={(url) => updateSetting("site_favicon", url || "")}
            />
            <ImageUpload
              square
              label="Apple touch icon (180×180)"
              value={settings.site_apple_icon}
              onChange={(url) => updateSetting("site_apple_icon", url || "")}
            />
            <ImageUpload
              square
              label="Manifest icon (192×192)"
              value={settings.site_icon_192}
              onChange={(url) => updateSetting("site_icon_192", url || "")}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Structured Data (Schema.org)</CardTitle>
          <CardDescription>
            JSON-LD injected on every page. Trips are published as Product, articles as
            BlogPosting, plus company Organization data.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <SwitchRow
            label="Enable structured data"
            hint="Master switch for all JSON-LD output."
            checked={settings.schema_enabled === "true"}
            onChange={(c) => updateSetting("schema_enabled", String(c))}
          />

          <div className="border-t border-gray-200 pt-4 grid gap-4 sm:grid-cols-2">
            <Field label="Organization type">
              <Select
                value={settings.schema_org_type || "TravelAgency"}
                onValueChange={(v) => updateSetting("schema_org_type", v)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TravelAgency">TravelAgency</SelectItem>
                  <SelectItem value="LocalBusiness">LocalBusiness</SelectItem>
                  <SelectItem value="Organization">Organization</SelectItem>
                  <SelectItem value="TouristInformationCenter">TouristInformationCenter</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Organization name">
              <Input
                value={settings.schema_org_name || ""}
                onChange={(e) => updateSetting("schema_org_name", e.target.value)}
                placeholder="Legal brand name"
              />
            </Field>
            <Field label="Legal name">
              <Input
                value={settings.schema_org_legal_name || ""}
                onChange={(e) => updateSetting("schema_org_legal_name", e.target.value)}
                placeholder="Registered company name"
              />
            </Field>
            <Field label="Organization phone">
              <Input
                value={settings.schema_org_phone || ""}
                onChange={(e) => updateSetting("schema_org_phone", e.target.value)}
                placeholder="+977-..."
              />
            </Field>
            <Field label="Organization email">
              <Input
                value={settings.schema_org_email || ""}
                onChange={(e) => updateSetting("schema_org_email", e.target.value)}
                placeholder="info@example.com"
              />
            </Field>
            <Field label="Price range">
              <Input
                value={settings.schema_org_price_range || ""}
                onChange={(e) => updateSetting("schema_org_price_range", e.target.value)}
                placeholder="$$"
              />
            </Field>
            <Field label="Founding year">
              <Input
                value={settings.schema_org_founding_year || ""}
                onChange={(e) => updateSetting("schema_org_founding_year", e.target.value)}
                placeholder="2012"
              />
            </Field>
            <ImageUpload
              label="Organization logo"
              value={settings.schema_org_logo}
              onChange={(url) => updateSetting("schema_org_logo", url || "")}
            />
          </div>

          <Field label="Organization description">
            <Textarea
              value={settings.schema_org_description || ""}
              onChange={(e) => updateSetting("schema_org_description", e.target.value)}
              rows={2}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Street address">
              <Input
                value={settings.schema_address_street || ""}
                onChange={(e) => updateSetting("schema_address_street", e.target.value)}
              />
            </Field>
            <Field label="City">
              <Input
                value={settings.schema_address_city || ""}
                onChange={(e) => updateSetting("schema_address_city", e.target.value)}
              />
            </Field>
            <Field label="Region / state">
              <Input
                value={settings.schema_address_region || ""}
                onChange={(e) => updateSetting("schema_address_region", e.target.value)}
              />
            </Field>
            <Field label="Postal code">
              <Input
                value={settings.schema_address_postal || ""}
                onChange={(e) => updateSetting("schema_address_postal", e.target.value)}
              />
            </Field>
            <Field label="Country code" hint="ISO 3166-1 alpha-2, e.g. NP">
              <Input
                value={settings.schema_address_country || ""}
                onChange={(e) => updateSetting("schema_address_country", e.target.value)}
                maxLength={2}
              />
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Latitude">
                <Input
                  value={settings.schema_org_lat || ""}
                  onChange={(e) => updateSetting("schema_org_lat", e.target.value)}
                  placeholder="27.7172"
                />
              </Field>
              <Field label="Longitude">
                <Input
                  value={settings.schema_org_lng || ""}
                  onChange={(e) => updateSetting("schema_org_lng", e.target.value)}
                  placeholder="85.3240"
                />
              </Field>
            </div>
          </div>

          <Field
            label="Social profiles (sameAs)"
            hint="One URL per line. Powers entity verification with search engines."
          >
            <Textarea
              value={settings.schema_same_as || ""}
              onChange={(e) => updateSetting("schema_same_as", e.target.value)}
              rows={4}
            />
          </Field>

          <SwitchRow
            label="Site search action"
            hint="Adds a WebSite SearchAction pointing to /trips?search=."
            checked={settings.schema_search_action === "true"}
            onChange={(c) => updateSetting("schema_search_action", String(c))}
          />
          <SwitchRow
            label="Breadcrumb schema"
            checked={settings.schema_breadcrumbs === "true"}
            onChange={(c) => updateSetting("schema_breadcrumbs", String(c))}
          />

          <div className="border-t border-gray-200 pt-4 space-y-4">
            <SwitchRow
              label="Publish trips as Product schema"
              hint="Adds name, images, price, availability and optional aggregate rating on trip pages."
              checked={settings.schema_product_enabled === "true"}
              onChange={(c) => updateSetting("schema_product_enabled", String(c))}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product brand">
                <Input
                  value={settings.schema_product_brand || ""}
                  onChange={(e) => updateSetting("schema_product_brand", e.target.value)}
                  placeholder="Brand shown in offers"
                />
              </Field>
              <Field label="Price currency">
                <Select
                  value={settings.schema_product_currency || "USD"}
                  onValueChange={(v) => updateSetting("schema_product_currency", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD</SelectItem>
                    <SelectItem value="NPR">NPR</SelectItem>
                    <SelectItem value="EUR">EUR</SelectItem>
                    <SelectItem value="GBP">GBP</SelectItem>
                    <SelectItem value="AUD">AUD</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Availability">
                <Select
                  value={settings.schema_product_availability || "InStock"}
                  onValueChange={(v) => updateSetting("schema_product_availability", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="InStock">InStock</SelectItem>
                    <SelectItem value="LimitedAvailability">LimitedAvailability</SelectItem>
                    <SelectItem value="PreOrder">PreOrder</SelectItem>
                    <SelectItem value="SoldOut">SoldOut</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Condition">
                <Select
                  value={settings.schema_product_condition || "NewCondition"}
                  onValueChange={(v) => updateSetting("schema_product_condition", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NewCondition">NewCondition</SelectItem>
                    <SelectItem value="UsedCondition">UsedCondition</SelectItem>
                    <SelectItem value="RefurbishedCondition">RefurbishedCondition</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Price valid for (days)">
                <Input
                  value={settings.schema_product_valid_days || ""}
                  onChange={(e) => updateSetting("schema_product_valid_days", e.target.value)}
                  placeholder="365"
                />
              </Field>
            </div>
            <SwitchRow
              label="Include aggregate rating from testimonials"
              checked={settings.schema_product_include_rating === "true"}
              onChange={(c) => updateSetting("schema_product_include_rating", String(c))}
            />
            <SwitchRow
              label="Publish articles as BlogPosting schema"
              checked={settings.schema_article_enabled === "true"}
              onChange={(c) => updateSetting("schema_article_enabled", String(c))}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>llms.txt</CardTitle>
          <CardDescription>
            Machine-readable summary for AI crawlers at <code>/llms.txt</code>. Trips,
            destinations and guides are listed automatically.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <SwitchRow
            label="Serve /llms.txt"
            checked={settings.llms_enabled !== "false"}
            onChange={(c) => updateSetting("llms_enabled", String(c))}
          />
          <Field label="Summary" hint="One short paragraph describing the business.">
            <Textarea
              value={settings.llms_summary || ""}
              onChange={(e) => updateSetting("llms_summary", e.target.value)}
              rows={3}
            />
          </Field>

          <div className="space-y-3">
            <Label>Extra sections</Label>
            {llmsSections.map((section, index) => (
              <div key={index} className="border border-gray-200 rounded-[2px] p-3 space-y-2">
                <div className="flex items-center gap-2">
                  <Input
                    value={section.heading || ""}
                    onChange={(e) => {
                      const next = [...llmsSections];
                      next[index] = { ...next[index], heading: e.target.value };
                      setLlmsSections(next);
                    }}
                    placeholder="Section heading"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => setLlmsSections(llmsSections.filter((_, i) => i !== index))}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
                <Textarea
                  value={section.body || ""}
                  onChange={(e) => {
                    const next = [...llmsSections];
                    next[index] = { ...next[index], body: e.target.value };
                    setLlmsSections(next);
                  }}
                  rows={2}
                  placeholder="Markdown content"
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLlmsSections([...llmsSections, { heading: "", body: "" }])}
            >
              <Plus className="h-4 w-4 mr-1" /> Add section
            </Button>
          </div>
        </CardContent>
      </Card>

      <Button onClick={onSave} disabled={isSaving}>
        <Save className="h-4 w-4 mr-1" /> Save SEO
      </Button>
    </div>
  );
}
