export type LocalizedValue = string | Partial<Record<string, string>>;

export interface SelectedItem {
  label: string;
  value: string | number;
  key?: string;
  url?: string;
  image?: unknown;
  icon?: unknown;
  [key: string]: unknown;
}

export const DEFAULT_FALLBACK_IMAGE =
  "https://cdn.salla.network/images/themes/default/placeholder.jpg";

export const SVG_FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' fill='%23f3f4f6'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Cpath d='M160 165a36 36 0 1 0 72 0 36 36 0 1 0-72 0zm-50 155h180l-52-68-33 41-24-29-71 56z' fill='%239ca3af'/%3E%3C/svg%3E";

/** Converts Twilight form-builder values (`true`, `"true"`, `1`, `"on"`) to boolean. */
export function toBoolean(val: unknown, defaultValue = false): boolean {
  if (val === undefined || val === null || val === "") return defaultValue;
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  if (typeof val === "string") {
    const s = val.trim().toLowerCase();
    if (s === "true" || s === "1" || s === "yes" || s === "on") return true;
    if (s === "false" || s === "0" || s === "no" || s === "off") return false;
  }
  return defaultValue;
}

/** Parses `config` property which may arrive as an object or JSON string. */
export function parseConfig<T extends Record<string, unknown>>(
  config: T | string | undefined,
  componentName?: string
): T {
  if (!config) {
    if (componentName) {
      try {
        const raw = (
          window as unknown as {
            customComponentsRaw?: Record<string, { fields?: Array<{ id: string; value: unknown }> }>;
          }
        )?.customComponentsRaw?.[componentName];
        if (raw?.fields && Array.isArray(raw.fields)) {
          return Object.fromEntries(raw.fields.map((f) => [f.id, f.value])) as T;
        }
      } catch {}
    }
    return {} as T;
  }
  if (typeof config === "string") {
    try {
      return JSON.parse(config) as T;
    } catch {
      return {} as T;
    }
  }
  return config;
}

/** Picks localized value (`{ ar, en }`) matching document language, or returns plain string. */
export function pickLocalized(value: LocalizedValue | undefined): string {
  if (!value) return "";
  if (typeof value === "string") return value;
  const lang = (document.documentElement.lang || "ar").slice(0, 2);
  return value[lang] || Object.values(value).find(Boolean) || "";
}

/** Normalizes URLs from plain strings, variable-list objects/arrays, or category items. */
export function resolveTwilightUrl(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed === "#" ? "" : trimmed;
  }

  if (Array.isArray(value)) {
    for (const item of value) {
      const resolved = resolveTwilightUrl(item);
      if (resolved) return resolved;
    }
    return "";
  }

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (obj.url && typeof obj.url === "string") return obj.url.trim();
    if (obj.link && typeof obj.link === "string") return obj.link.trim();

    if (obj.value !== undefined && obj.value !== null) {
      const val = String(obj.value).trim();
      const key = String(obj.key || "").trim();

      if (val.startsWith("http://") || val.startsWith("https://") || val.startsWith("/")) {
        return val;
      }

      switch (key) {
        case "products":
          return `/products/${val}`;
        case "categories":
          return `/categories/${val}`;
        case "brands":
          return `/brands/${val}`;
        case "pages":
          return `/pages/${val}`;
        case "blog_articles":
          return `/blog/${val}`;
        case "blog_categories":
          return `/blog/categories/${val}`;
        case "offers_link":
          return `/offers`;
        case "brands_link":
          return `/brands`;
        case "blog_link":
          return `/blog`;
        case "custom":
        default:
          return val;
      }
    }
  }

  return "";
}

/** Extracts an image URL from string, array, or object formats. */
export function resolveTwilightImage(value: unknown): string {
  if (!value) return "";
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    for (const item of value) {
      const url = resolveTwilightImage(item);
      if (url) return url;
    }
    return "";
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const key of ["url", "src", "secure_url", "cdn_url", "image", "link", "value", "path"]) {
      const url = resolveTwilightImage(obj[key]);
      if (url) return url;
    }
    const lang = (document.documentElement.lang || "ar").slice(0, 2);
    const localized = resolveTwilightImage(obj[lang]);
    if (localized) return localized;
    for (const nested of Object.values(obj)) {
      const url = resolveTwilightImage(nested);
      if (url) return url;
    }
  }
  return "";
}

/** Handles broken images by falling back to Salla placeholder, then inline SVG. */
export function handleImageError(event: Event): void {
  const img = event.currentTarget as HTMLImageElement | null;
  if (!img) return;
  if (img.src !== DEFAULT_FALLBACK_IMAGE && !img.src.startsWith("data:image/svg")) {
    img.src = DEFAULT_FALLBACK_IMAGE;
  } else if (img.src !== SVG_FALLBACK_IMAGE) {
    img.src = SVG_FALLBACK_IMAGE;
  }
}

/** Checks if the document is in RTL mode. */
export function isRtlDocument(): boolean {
  return (
    (document.documentElement.dir || "").toLowerCase() === "rtl" ||
    (document.documentElement.lang || "ar").startsWith("ar")
  );
}
