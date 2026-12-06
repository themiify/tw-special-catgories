import { css, html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import {
  DEFAULT_FALLBACK_IMAGE,
  handleImageError,
  isRtlDocument,
  parseConfig,
  pickLocalized,
  resolveTwilightImage,
  resolveTwilightUrl,
  toBoolean,
  type LocalizedValue,
  type SelectedItem,
} from "../../shared/twilight-helpers";

interface StoryItem {
  category?: SelectedItem[];
  title?: LocalizedValue;
  image?: LocalizedValue;
  url?: unknown;
  badge?: LocalizedValue;
  badge_bg?: LocalizedValue;
  badge_text?: LocalizedValue;
}

interface CategoryStoriesConfig extends Record<string, unknown> {
  section_title?: LocalizedValue;
  section_subtitle?: LocalizedValue;
  view_all_text?: LocalizedValue;
  view_all_url?: unknown;
  shape?: Array<{ value?: string }> | string;
  item_size?: number;
  show_ring?: boolean | string;
  ring_color?: string;
  ring_color_2?: string;
  section_bg?: string;
  text_color?: string;
  padding_top?: number;
  padding_bottom?: number;
  items?: StoryItem[];
}

export default class CategoryStories extends LitElement {
  @property({ type: Object }) config?: CategoryStoriesConfig | string;

  static styles = css`
    :host {
      display: block;
      font-family: inherit;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    @keyframes csFadeUp {
      0% {
        opacity: 0;
        transform: translateY(14px) scale(0.96);
      }
      100% {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .cs-section {
      background: var(--cs-bg, #ffffff);
      color: var(--cs-text, #111827);
      padding-inline: 1rem;
    }

    .cs-container {
      max-width: 1360px;
      margin: 0 auto;
    }

    .cs-header {
      display: flex;
      align-items: flex-end;
      justify-content: space-between;
      gap: 1rem;
      margin-bottom: 1.75rem;
    }

    .cs-title {
      margin: 0;
      font-size: clamp(1.3rem, 2.2vw, 1.85rem);
      font-weight: 800;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }

    .cs-subtitle {
      margin: 0.3rem 0 0;
      font-size: 0.92rem;
      opacity: 0.68;
    }

    .cs-view-all {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.88rem;
      font-weight: 700;
      color: var(--cs-text, #111827);
      text-decoration: none;
      white-space: nowrap;
      padding: 0.45rem 0.95rem;
      border-radius: 9999px;
      border: 1px solid rgba(0, 0, 0, 0.1);
      transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cs-view-all svg {
      width: 14px;
      height: 14px;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cs-view-all:hover {
      background: var(--cs-text, #111827);
      color: var(--cs-bg, #ffffff);
      border-color: transparent;
    }

    [dir="rtl"] .cs-view-all:hover svg {
      transform: translateX(-3px);
    }

    [dir="ltr"] .cs-view-all:hover svg {
      transform: translateX(3px);
    }

    .cs-track {
      display: flex;
      align-items: flex-start;
      gap: clamp(1rem, 2.2vw, 1.85rem);
      overflow-x: auto;
      scroll-snap-type: x proximity;
      scroll-behavior: smooth;
      padding: 0.75rem 0.25rem 0.85rem;
      scrollbar-width: none;
    }

    .cs-track::-webkit-scrollbar {
      display: none;
    }

    @media (min-width: 1024px) {
      .cs-track.is-centered {
        justify-content: center;
      }
    }

    .cs-item {
      flex: 0 0 auto;
      width: calc(var(--cs-size, 108px) + 22px);
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      text-decoration: none;
      color: inherit;
      scroll-snap-align: start;
      position: relative;
      cursor: pointer;
      animation: csFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--cs-delay, 0ms);
    }

    .cs-ring {
      width: var(--cs-size, 108px);
      height: var(--cs-size, 108px);
      padding: 3px;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.08);
      transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
    }

    .cs-ring.has-ring {
      background: conic-gradient(from 140deg, var(--cs-ring-1, #111827), var(--cs-ring-2, #c9a227), var(--cs-ring-1, #111827));
    }

    .cs-ring.is-rounded {
      border-radius: 24px;
    }

    .cs-item:hover .cs-ring {
      transform: translateY(-5px) scale(1.03);
    }

    .cs-avatar {
      width: 100%;
      height: 100%;
      border-radius: inherit;
      background: #f5f5f5;
      padding: 3px;
      overflow: hidden;
    }

    .cs-ring.has-ring .cs-avatar {
      background: var(--cs-bg, #ffffff);
    }

    .cs-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      border-radius: inherit;
      display: block;
      transition: transform 0.65s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cs-item:hover .cs-avatar img {
      transform: scale(1.08);
    }

    .cs-badge {
      position: absolute;
      bottom: -5px;
      left: 50%;
      transform: translateX(-50%);
      padding: 0.18rem 0.65rem;
      border-radius: 9999px;
      font-size: 0.68rem;
      font-weight: 700;
      line-height: 1.3;
      white-space: nowrap;
      border: 1.5px solid var(--cs-bg, #ffffff);
      z-index: 2;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cs-item:hover .cs-badge {
      transform: translateX(-50%) translateY(-2px);
    }

    .cs-label {
      margin-top: 0.8rem;
      font-size: 0.9rem;
      font-weight: 700;
      line-height: 1.35;
      max-width: 100%;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      opacity: 0.88;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.4s ease;
    }

    .cs-item:hover .cs-label {
      transform: translateY(-2px);
      opacity: 1;
    }
  `;

  connectedCallback(): void {
    super.connectedCallback();
    document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged);
  }

  disconnectedCallback(): void {
    document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged);
    super.disconnectedCallback();
  }

  private onSettingsChanged = (): void => {
    this.requestUpdate();
  };

  private get settings(): CategoryStoriesConfig {
    return parseConfig(this.config, "category-stories");
  }

  private get items(): StoryItem[] {
    const raw = this.settings.items;
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) =>
      Boolean(pickLocalized(item.title) || item.category?.[0]?.label || resolveTwilightImage(item.image))
    );
  }

  private get shapeValue(): string {
    const raw = this.settings.shape;
    if (typeof raw === "string") return raw;
    if (Array.isArray(raw) && raw[0]?.value) return String(raw[0].value);
    return "circle";
  }

  private itemLink(item: StoryItem): string {
    const explicit = resolveTwilightUrl(item.url);
    if (explicit) return explicit;
    const cat = item.category?.[0];
    if (cat?.value) return `/categories/${cat.value}`;
    return "#";
  }

  private itemTitle(item: StoryItem): string {
    return pickLocalized(item.title) || item.category?.[0]?.label || "";
  }

  private itemImage(item: StoryItem): string {
    return (
      resolveTwilightImage(item.image) ||
      resolveTwilightImage(item.category?.[0]?.image) ||
      DEFAULT_FALLBACK_IMAGE
    );
  }

  render() {
    const items = this.items;
    if (!items.length) return nothing;

    const s = this.settings;
    const isRtl = isRtlDocument();
    const title = pickLocalized(s.section_title);
    const subtitle = pickLocalized(s.section_subtitle);
    const viewAllText = pickLocalized(s.view_all_text);
    const viewAllUrl = resolveTwilightUrl(s.view_all_url) || "/categories";
    const isRounded = this.shapeValue === "rounded";
    const showRing = toBoolean(s.show_ring, true);
    const size = Math.min(140, Math.max(68, Number(s.item_size) || 108));
    const padTop = Number(s.padding_top ?? 32);
    const padBottom = Number(s.padding_bottom ?? 32);

    const style = [
      `--cs-bg: ${s.section_bg || "#ffffff"}`,
      `--cs-text: ${s.text_color || "#111827"}`,
      `--cs-ring-1: ${s.ring_color || "#111827"}`,
      `--cs-ring-2: ${s.ring_color_2 || "#C9A227"}`,
      `--cs-size: ${size}px`,
      `padding-block-start: ${padTop}px`,
      `padding-block-end: ${padBottom}px`,
    ].join(";");

    return html`
      <section class="cs-section" dir=${isRtl ? "rtl" : "ltr"} style=${style}>
        <div class="cs-container">
          ${title || subtitle || viewAllText
            ? html`
                <div class="cs-header">
                  <div>
                    ${title ? html`<h2 class="cs-title">${title}</h2>` : nothing}
                    ${subtitle ? html`<p class="cs-subtitle">${subtitle}</p>` : nothing}
                  </div>
                  ${viewAllText
                    ? html`<a class="cs-view-all" href=${viewAllUrl}>
                        <span>${viewAllText}</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d=${isRtl ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                          />
                        </svg>
                      </a>`
                    : nothing}
                </div>
              `
            : nothing}

          <div class="cs-track ${classMap({ "is-centered": items.length <= 7 })}">
            ${repeat(
              items,
              (item, idx) => `${this.itemTitle(item)}-${idx}`,
              (item, idx) => {
                const label = this.itemTitle(item);
                const img = this.itemImage(item);
                const badge = pickLocalized(item.badge);
                const badgeBg = pickLocalized(item.badge_bg) || "#111827";
                const badgeText = pickLocalized(item.badge_text) || "#ffffff";

                return html`
                  <a
                    class="cs-item"
                    href=${this.itemLink(item)}
                    style="--cs-delay:${idx * 55}ms"
                  >
                    <div
                      class="cs-ring ${classMap({
                        "has-ring": showRing,
                        "is-rounded": isRounded,
                      })}"
                    >
                      <div class="cs-avatar">
                        <img
                          src=${img}
                          alt=${label}
                          loading="lazy"
                          decoding="async"
                          @error=${handleImageError}
                        />
                      </div>
                      ${badge
                        ? html`<span
                            class="cs-badge"
                            style="background:${badgeBg};color:${badgeText};"
                            >${badge}</span
                          >`
                        : nothing}
                    </div>
                    ${label ? html`<span class="cs-label">${label}</span>` : nothing}
                  </a>
                `;
              }
            )}
          </div>
        </div>
      </section>
    `;
  }
}
