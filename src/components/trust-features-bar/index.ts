import { css, html, LitElement, nothing } from "lit";
import { property } from "lit/decorators.js";
import { repeat } from "lit/directives/repeat.js";
import {
  handleImageError,
  isRtlDocument,
  parseConfig,
  pickLocalized,
  resolveTwilightImage,
  resolveTwilightUrl,
  type LocalizedValue,
} from "../../shared/twilight-helpers";

interface TrustFeatureItem {
  title?: LocalizedValue;
  description?: LocalizedValue;
  icon?: LocalizedValue;
  url?: unknown;
}

interface TrustFeaturesConfig extends Record<string, unknown> {
  section_title?: LocalizedValue;
  columns?: number;
  section_bg?: string;
  card_bg?: string;
  text_color?: string;
  accent_color?: string;
  card_radius?: number;
  padding_top?: number;
  padding_bottom?: number;
  items?: TrustFeatureItem[];
}

export default class TrustFeaturesBar extends LitElement {
  @property({ type: Object }) config?: TrustFeaturesConfig | string;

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

    @keyframes tfFadeIn {
      0% {
        opacity: 0;
        transform: translateY(14px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .tf-section {
      background: var(--tf-bg, #ffffff);
      color: var(--tf-text, #111827);
      padding-inline: 0.85rem;
    }

    @media (min-width: 768px) {
      .tf-section {
        padding-inline: 1.25rem;
      }
    }

    .tf-container {
      max-width: 1360px;
      margin: 0 auto;
    }

    .tf-header {
      text-align: center;
      margin-bottom: clamp(1.35rem, 2.8vw, 2.1rem);
    }

    .tf-heading {
      margin: 0;
      font-size: clamp(1.3rem, 2.3vw, 1.9rem);
      font-weight: 800;
      letter-spacing: -0.01em;
    }

    /* Mobile-first 2-column grid */
    .tf-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.75rem;
    }

    @media (min-width: 640px) {
      .tf-grid {
        gap: 1.1rem;
      }
    }

    @media (min-width: 1024px) {
      .tf-grid {
        grid-template-columns: repeat(var(--tf-cols, 4), 1fr);
        gap: 1.2rem;
      }
    }

    .tf-card {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.85rem;
      padding: 1.25rem 1rem;
      border-radius: clamp(16px, 2.2vw, var(--tf-radius, 22px));
      background: var(--tf-card-bg, #f8fafc);
      border: 1px solid rgba(0, 0, 0, 0.06);
      text-decoration: none;
      color: inherit;
      animation: tfFadeIn 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--tf-delay, 0ms);
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.45s ease;
    }

    @media (min-width: 640px) {
      .tf-card {
        flex-direction: row;
        align-items: flex-start;
        text-align: start;
        gap: 1.05rem;
        padding: 1.55rem;
      }
    }

    .tf-card::after {
      content: "";
      position: absolute;
      bottom: 0;
      left: 50%;
      transform: translateX(-50%);
      width: 0;
      height: 2.5px;
      border-radius: 9999px;
      background: var(--tf-accent, #111827);
      transition: width 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tf-card:hover {
      transform: translateY(-4px);
      border-color: rgba(0, 0, 0, 0.14);
    }

    .tf-card:hover::after {
      width: 44%;
    }

    .tf-icon-wrap {
      width: 52px;
      height: 52px;
      border-radius: 16px;
      padding: 4px;
      background: rgba(0, 0, 0, 0.03);
      flex-shrink: 0;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @media (min-width: 640px) {
      .tf-icon-wrap {
        width: 56px;
        height: 56px;
      }
    }

    .tf-card:hover .tf-icon-wrap {
      transform: scale(1.06);
    }

    .tf-icon {
      width: 100%;
      height: 100%;
      border-radius: 12px;
      background: #ffffff;
      border: 1px solid rgba(0, 0, 0, 0.06);
      display: grid;
      place-items: center;
      color: var(--tf-accent, #111827);
      transition: background-color 0.45s ease, color 0.45s ease, border-color 0.45s ease;
    }

    .tf-card:hover .tf-icon {
      background: var(--tf-accent, #111827);
      color: #ffffff;
      border-color: transparent;
    }

    .tf-icon img {
      width: 24px;
      height: 24px;
      object-fit: contain;
    }

    .tf-icon svg {
      width: 22px;
      height: 22px;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tf-card:hover .tf-icon svg {
      transform: scale(1.08);
    }

    .tf-body {
      min-width: 0;
    }

    .tf-title {
      margin: 0;
      font-size: clamp(0.9rem, 1.3vw, 1.04rem);
      font-weight: 800;
      line-height: 1.35;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .tf-card:hover .tf-title {
      transform: translateY(-1px);
    }

    .tf-desc {
      margin: 0.3rem 0 0;
      font-size: clamp(0.76rem, 1.1vw, 0.86rem);
      opacity: 0.7;
      line-height: 1.55;
      transition: opacity 0.4s ease;
    }

    .tf-card:hover .tf-desc {
      opacity: 0.92;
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

  private get settings(): TrustFeaturesConfig {
    return parseConfig(this.config, "trust-features-bar");
  }

  private get items(): TrustFeatureItem[] {
    const raw = this.settings.items;
    if (!Array.isArray(raw)) return [];
    return raw.filter((item) => Boolean(pickLocalized(item.title) || pickLocalized(item.description)));
  }

  private renderDefaultIcon(idx: number) {
    switch (idx % 4) {
      case 0:
        return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 6h11v10H3zM14 9h4l3 3v4h-7V9z" />
          <circle cx="7.5" cy="17.5" r="1.75" />
          <circle cx="17.5" cy="17.5" r="1.75" />
        </svg>`;
      case 1:
        return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4" />
        </svg>`;
      case 2:
        return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" />
        </svg>`;
      default:
        return html`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path stroke-linecap="round" d="M3 10h18M7 15h4" />
        </svg>`;
    }
  }

  render() {
    const items = this.items;
    if (!items.length) return nothing;

    const s = this.settings;
    const title = pickLocalized(s.section_title);
    const cols = Math.min(4, Math.max(2, Number(s.columns) || 4));

    const style = [
      `--tf-bg: ${s.section_bg || "#ffffff"}`,
      `--tf-card-bg: ${s.card_bg || "#F8FAFC"}`,
      `--tf-text: ${s.text_color || "#111827"}`,
      `--tf-accent: ${s.accent_color || "#111827"}`,
      `--tf-cols: ${cols}`,
      `--tf-radius: ${Number(s.card_radius ?? 22)}px`,
      `padding-block-start: ${Number(s.padding_top ?? 32)}px`,
      `padding-block-end: ${Number(s.padding_bottom ?? 32)}px`,
    ].join(";");

    return html`
      <section class="tf-section" dir=${isRtlDocument() ? "rtl" : "ltr"} style=${style}>
        <div class="tf-container">
          ${title
            ? html`<header class="tf-header"><h2 class="tf-heading">${title}</h2></header>`
            : nothing}

          <div class="tf-grid">
            ${repeat(
              items,
              (item, idx) => `${pickLocalized(item.title)}-${idx}`,
              (item, idx) => {
                const label = pickLocalized(item.title);
                const desc = pickLocalized(item.description);
                const iconUrl = resolveTwilightImage(item.icon);
                const link = resolveTwilightUrl(item.url);

                const inner = html`
                  <div class="tf-icon-wrap">
                    <div class="tf-icon">
                      ${iconUrl
                        ? html`<img src=${iconUrl} alt="" loading="lazy" @error=${handleImageError} />`
                        : this.renderDefaultIcon(idx)}
                    </div>
                  </div>
                  <div class="tf-body">
                    ${label ? html`<h3 class="tf-title">${label}</h3>` : nothing}
                    ${desc ? html`<p class="tf-desc">${desc}</p>` : nothing}
                  </div>
                `;

                return link
                  ? html`<a class="tf-card" href=${link} style="--tf-delay:${idx * 65}ms;">${inner}</a>`
                  : html`<div class="tf-card" style="--tf-delay:${idx * 65}ms;">${inner}</div>`;
              }
            )}
          </div>
        </div>
      </section>
    `;
  }
}
