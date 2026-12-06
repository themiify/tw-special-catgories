import { LitElement as v, css as x, html as e, nothing as d } from "lit";
import { property as w } from "lit/decorators.js";
import { repeat as k } from "lit/directives/repeat.js";
import { p as y, a, i as $, r as z, b as C, h as M } from "./twilight-helpers-C39DaUpP.js";
var _ = Object.defineProperty, j = (p, r, t, l) => {
  for (var n = void 0, o = p.length - 1, i; o >= 0; o--)
    (i = p[o]) && (n = i(r, t, n) || n);
  return n && _(r, t, n), n;
};
const f = class f extends v {
  constructor() {
    super(...arguments), this.onSettingsChanged = () => {
      this.requestUpdate();
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged);
  }
  disconnectedCallback() {
    document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged), super.disconnectedCallback();
  }
  get settings() {
    return y(this.config, "trust-features-bar");
  }
  get items() {
    const r = this.settings.items;
    return Array.isArray(r) ? r.filter((t) => !!(a(t.title) || a(t.description))) : [];
  }
  renderDefaultIcon(r) {
    switch (r % 4) {
      case 0:
        return e`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M3 6h11v10H3zM14 9h4l3 3v4h-7V9z" />
          <circle cx="7.5" cy="17.5" r="1.75" />
          <circle cx="17.5" cy="17.5" r="1.75" />
        </svg>`;
      case 1:
        return e`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 3l7 3v6c0 5-3.5 8-7 9-3.5-1-7-4-7-9V6l7-3z" />
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4" />
        </svg>`;
      case 2:
        return e`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <path stroke-linecap="round" stroke-linejoin="round" d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" />
        </svg>`;
      default:
        return e`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path stroke-linecap="round" d="M3 10h18M7 15h4" />
        </svg>`;
    }
  }
  render() {
    const r = this.items;
    if (!r.length) return d;
    const t = this.settings, l = a(t.section_title), n = Math.min(4, Math.max(2, Number(t.columns) || 4)), o = [
      `--tf-bg: ${t.section_bg || "#ffffff"}`,
      `--tf-card-bg: ${t.card_bg || "#F8FAFC"}`,
      `--tf-text: ${t.text_color || "#111827"}`,
      `--tf-accent: ${t.accent_color || "#111827"}`,
      `--tf-cols: ${n}`,
      `--tf-radius: ${Number(t.card_radius ?? 22)}px`,
      `padding-block-start: ${Number(t.padding_top ?? 32)}px`,
      `padding-block-end: ${Number(t.padding_bottom ?? 32)}px`
    ].join(";");
    return e`
      <section class="tf-section" dir=${$() ? "rtl" : "ltr"} style=${o}>
        <div class="tf-container">
          ${l ? e`<header class="tf-header"><h2 class="tf-heading">${l}</h2></header>` : d}

          <div class="tf-grid">
            ${k(
      r,
      (i, s) => `${a(i.title)}-${s}`,
      (i, s) => {
        const g = a(i.title), h = a(i.description), m = z(i.icon), u = C(i.url), b = e`
                  <div class="tf-icon-wrap">
                    <div class="tf-icon">
                      ${m ? e`<img src=${m} alt="" loading="lazy" @error=${M} />` : this.renderDefaultIcon(s)}
                    </div>
                  </div>
                  <div class="tf-body">
                    ${g ? e`<h3 class="tf-title">${g}</h3>` : d}
                    ${h ? e`<p class="tf-desc">${h}</p>` : d}
                  </div>
                `;
        return u ? e`<a class="tf-card" href=${u} style="--tf-delay:${s * 65}ms;">${b}</a>` : e`<div class="tf-card" style="--tf-delay:${s * 65}ms;">${b}</div>`;
      }
    )}
          </div>
        </div>
      </section>
    `;
  }
};
f.styles = x`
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
let c = f;
j([
  w({ type: Object })
], c.prototype, "config");
typeof c < "u" && c.registerSallaComponent("salla-trust-features-bar");
export {
  c as default
};
