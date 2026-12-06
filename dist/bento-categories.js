import { LitElement as $, css as k, nothing as n, html as a } from "lit";
import { property as z } from "lit/decorators.js";
import { repeat as _ } from "lit/directives/repeat.js";
import { p as C, a as s, r as g, b as j, D as L, t as A, i as E, h as T } from "./twilight-helpers-C39DaUpP.js";
var Y = Object.defineProperty, F = (f, t, e, r) => {
  for (var i = void 0, d = f.length - 1, o; d >= 0; d--)
    (o = f[d]) && (i = o(t, e, i) || i);
  return i && Y(t, e, i), i;
};
const p = class p extends $ {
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
    return C(this.config, "bento-categories");
  }
  get cards() {
    const t = this.settings.cards;
    return Array.isArray(t) ? t.filter(
      (e) => {
        var r, i;
        return !!(s(e.title) || (i = (r = e.category) == null ? void 0 : r[0]) != null && i.label || g(e.image));
      }
    ) : [];
  }
  cardLink(t) {
    var i;
    const e = j(t.url);
    if (e) return e;
    const r = (i = t.category) == null ? void 0 : i[0];
    return r != null && r.value ? `/categories/${r.value}` : "#";
  }
  cardTitle(t) {
    var e, r;
    return s(t.title) || ((r = (e = t.category) == null ? void 0 : e[0]) == null ? void 0 : r.label) || "";
  }
  cardImage(t) {
    var e, r;
    return g(t.image) || g((r = (e = t.category) == null ? void 0 : e[0]) == null ? void 0 : r.image) || L;
  }
  layoutClass(t, e) {
    return t === 0 && e >= 3 ? "is-featured" : e === 4 && t === 3 || e === 2 ? "is-wide" : "";
  }
  render() {
    const t = this.cards;
    if (!t.length) return n;
    const e = this.settings, r = s(e.section_title), i = s(e.section_subtitle), d = A(e.show_arrow, !0), o = E(), x = o ? "تصفّح" : "Explore", v = [
      `--bc-bg: ${e.section_bg || "#ffffff"}`,
      `--bc-heading: ${e.heading_color || "#111827"}`,
      `--bc-card-text: ${e.card_text_color || "#111827"}`,
      `--bc-badge-bg: ${e.badge_bg || "#ffffff"}`,
      `--bc-badge-text: ${e.badge_text || "#111827"}`,
      `--bc-gap: ${Number(e.grid_gap ?? 16)}px`,
      `--bc-radius: ${Number(e.card_radius ?? 26)}px`,
      `--bc-row-h: ${Math.max(220, Number(e.row_height ?? 280))}px`,
      `padding-block-start: ${Number(e.padding_top ?? 40)}px`,
      `padding-block-end: ${Number(e.padding_bottom ?? 40)}px`
    ].join(";");
    return a`
      <section class="bc-section" dir=${o ? "rtl" : "ltr"} style=${v}>
        <div class="bc-container">
          ${r || i ? a`
                <header class="bc-header">
                  ${r ? a`<h2 class="bc-title">${r}</h2>` : n}
                  ${i ? a`<p class="bc-subtitle">${i}</p>` : n}
                </header>
              ` : n}

          <div class="bc-grid">
            ${_(
      t,
      (c, b) => `${this.cardTitle(c)}-${b}`,
      (c, b) => {
        const m = this.cardTitle(c), h = s(c.subtitle), u = s(c.badge), w = s(c.bg_color) || "#F5F5F5", y = this.layoutClass(b, t.length);
        return a`
                  <a
                    class="bc-card ${y}"
                    href=${this.cardLink(c)}
                    style="background-color:${w};--bc-delay:${b * 70}ms;"
                  >
                    <div class="bc-info">
                      <div class="bc-top-meta">
                        ${u ? a`<span class="bc-badge">${u}</span>` : n}
                        ${m ? a`<h3 class="bc-card-title">${m}</h3>` : n}
                        ${h ? a`<p class="bc-card-sub">${h}</p>` : n}
                      </div>
                      ${d ? a`
                            <span class="bc-cta">
                              <span class="bc-cta-text">${x}</span>
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d=${o ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                                />
                              </svg>
                            </span>
                          ` : n}
                    </div>
                    <div class="bc-media">
                      <img
                        src=${this.cardImage(c)}
                        alt=${m}
                        loading="lazy"
                        decoding="async"
                        @error=${T}
                      />
                    </div>
                  </a>
                `;
      }
    )}
          </div>
        </div>
      </section>
    `;
  }
};
p.styles = k`
    :host {
      display: block;
      font-family: inherit;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    @keyframes bcReveal {
      0% {
        opacity: 0;
        transform: translateY(16px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .bc-section {
      background: var(--bc-bg, #ffffff);
      padding-inline: 0.85rem;
    }

    @media (min-width: 768px) {
      .bc-section {
        padding-inline: 1.25rem;
      }
    }

    .bc-container {
      max-width: 1360px;
      margin: 0 auto;
    }

    .bc-header {
      text-align: center;
      margin-bottom: clamp(1.35rem, 3vw, 2.25rem);
    }

    .bc-title {
      margin: 0;
      color: var(--bc-heading, #111827);
      font-size: clamp(1.35rem, 2.5vw, 2.1rem);
      font-weight: 800;
      line-height: 1.25;
      letter-spacing: -0.01em;
    }

    .bc-subtitle {
      margin: 0.45rem auto 0;
      max-width: 600px;
      color: var(--bc-heading, #111827);
      opacity: 0.68;
      font-size: clamp(0.85rem, 1.4vw, 0.96rem);
      line-height: 1.6;
    }

    /* Mobile-first 2-column true Bento mosaic */
    .bc-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: max(10px, calc(var(--bc-gap, 16px) * 0.72));
    }

    .bc-card.is-featured,
    .bc-card.is-wide {
      grid-column: span 2;
    }

    @media (min-width: 1024px) {
      .bc-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: var(--bc-gap, 16px);
        grid-auto-rows: minmax(calc(var(--bc-row-h, 280px) * 0.86), auto);
      }

      .bc-card.is-featured {
        grid-column: span 2;
        grid-row: span 2;
      }

      .bc-card.is-wide {
        grid-column: span 2;
      }
    }

    .bc-card {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 235px;
      border-radius: clamp(18px, 2.5vw, var(--bc-radius, 26px));
      overflow: hidden;
      text-decoration: none;
      color: var(--bc-card-text, #111827);
      border: 1px solid rgba(0, 0, 0, 0.06);
      isolation: isolate;
      animation: bcReveal 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--bc-delay, 0ms);
      transition: border-color 0.45s cubic-bezier(0.22, 1, 0.36, 1), transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bc-card.is-featured {
      display: grid;
      grid-template-columns: 1.08fr 0.92fr;
      align-items: stretch;
      min-height: 250px;
    }

    .bc-card.is-wide {
      display: grid;
      grid-template-columns: 1.15fr 0.85fr;
      align-items: stretch;
      min-height: 195px;
    }

    @media (min-width: 1024px) {
      .bc-card {
        min-height: 260px;
      }

      .bc-card.is-featured {
        min-height: 520px;
      }

      .bc-card.is-wide {
        min-height: 250px;
      }
    }

    .bc-card:hover {
      border-color: rgba(0, 0, 0, 0.16);
      transform: translateY(-3px);
    }

    .bc-info {
      padding: 1rem;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      align-items: flex-start;
      gap: 0.55rem;
      z-index: 2;
    }

    @media (min-width: 768px) {
      .bc-info {
        padding: 1.5rem;
        gap: 0.8rem;
      }

      .bc-card.is-featured .bc-info {
        padding: 2.25rem;
      }
    }

    .bc-top-meta {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.45rem;
    }

    .bc-badge {
      display: inline-flex;
      align-items: center;
      padding: 0.22rem 0.65rem;
      border-radius: 9999px;
      background: var(--bc-badge-bg, #ffffff);
      color: var(--bc-badge-text, #111827);
      font-size: 0.68rem;
      font-weight: 700;
      border: 1px solid rgba(0, 0, 0, 0.06);
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    @media (min-width: 768px) {
      .bc-badge {
        padding: 0.28rem 0.85rem;
        font-size: 0.74rem;
      }
    }

    .bc-card:hover .bc-badge {
      transform: translateY(-2px);
    }

    .bc-card-title {
      margin: 0;
      font-size: clamp(0.98rem, 1.7vw, 1.38rem);
      font-weight: 800;
      line-height: 1.25;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bc-card.is-featured .bc-card-title {
      font-size: clamp(1.25rem, 2.5vw, 2.3rem);
    }

    .bc-card.is-wide .bc-card-title {
      font-size: clamp(1.12rem, 2vw, 1.65rem);
    }

    .bc-card:hover .bc-card-title {
      transform: translateY(-2px);
    }

    .bc-card-sub {
      margin: 0.25rem 0 0;
      font-size: clamp(0.76rem, 1.2vw, 0.9rem);
      opacity: 0.72;
      line-height: 1.48;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      transition: opacity 0.45s ease;
    }

    .bc-card:hover .bc-card-sub {
      opacity: 0.92;
    }

    .bc-media {
      position: relative;
      height: 140px;
      padding: 0.5rem 0.5rem 0;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .bc-media::before {
      content: "";
      position: absolute;
      width: 78%;
      aspect-ratio: 1;
      bottom: -15%;
      left: 50%;
      transform: translateX(-50%);
      border-radius: 9999px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.65) 0%, transparent 72%);
      pointer-events: none;
      z-index: 0;
    }

    .bc-card.is-featured .bc-media,
    .bc-card.is-wide .bc-media {
      height: 100%;
      min-height: 185px;
      padding: 0.85rem 0.75rem 0;
    }

    @media (min-width: 1024px) {
      .bc-media {
        height: 175px;
        padding: 0.5rem 1rem 0;
      }

      .bc-card.is-featured .bc-media {
        min-height: 420px;
        padding: 2rem 1.5rem 0;
      }

      .bc-card.is-wide .bc-media {
        min-height: 230px;
        padding: 1rem 1.25rem 0;
      }
    }

    .bc-media img {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: bottom center;
      display: block;
      transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bc-card:hover .bc-media img {
      transform: translateY(-4px) scale(1.05);
    }

    .bc-cta {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.42rem 0.85rem;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
      color: #111827;
      font-size: 0.76rem;
      font-weight: 700;
      transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .bc-card:not(.is-featured):not(.is-wide) .bc-cta-text {
      display: none;
    }

    .bc-card:not(.is-featured):not(.is-wide) .bc-cta {
      width: 34px;
      height: 34px;
      padding: 0;
      justify-content: center;
    }

    @media (min-width: 768px) {
      .bc-cta {
        padding: 0.5rem 1.05rem;
        font-size: 0.82rem;
      }

      .bc-card:not(.is-featured):not(.is-wide) .bc-cta {
        width: 38px;
        height: 38px;
      }
    }

    .bc-card:hover .bc-cta {
      background: #111827;
      color: #ffffff;
      border-color: transparent;
    }

    .bc-cta svg {
      width: 14px;
      height: 14px;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    [dir="rtl"] .bc-card:hover .bc-cta svg {
      transform: translateX(-2px);
    }

    [dir="ltr"] .bc-card:hover .bc-cta svg {
      transform: translateX(2px);
    }
  `;
let l = p;
F([
  z({ type: Object })
], l.prototype, "config");
typeof l < "u" && l.registerSallaComponent("salla-bento-categories");
export {
  l as default
};
