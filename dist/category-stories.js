import { LitElement as T, css as j, nothing as c, html as a } from "lit";
import { property as B } from "lit/decorators.js";
import { classMap as u } from "lit/directives/class-map.js";
import { repeat as E } from "lit/directives/repeat.js";
import { p as M, a as n, r as f, b as v, D as U, i as I, t as Y, h as F } from "./twilight-helpers-C39DaUpP.js";
var R = Object.defineProperty, X = (b, t, e, r) => {
  for (var s = void 0, o = b.length - 1, l; o >= 0; o--)
    (l = b[o]) && (s = l(t, e, s) || s);
  return s && R(t, e, s), s;
};
const m = class m extends T {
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
    return M(this.config, "category-stories");
  }
  get items() {
    const t = this.settings.items;
    return Array.isArray(t) ? t.filter(
      (e) => {
        var r, s;
        return !!(n(e.title) || (s = (r = e.category) == null ? void 0 : r[0]) != null && s.label || f(e.image));
      }
    ) : [];
  }
  get shapeValue() {
    var e;
    const t = this.settings.shape;
    return typeof t == "string" ? t : Array.isArray(t) && ((e = t[0]) != null && e.value) ? String(t[0].value) : "circle";
  }
  itemLink(t) {
    var s;
    const e = v(t.url);
    if (e) return e;
    const r = (s = t.category) == null ? void 0 : s[0];
    return r != null && r.value ? `/categories/${r.value}` : "#";
  }
  itemTitle(t) {
    var e, r;
    return n(t.title) || ((r = (e = t.category) == null ? void 0 : e[0]) == null ? void 0 : r.label) || "";
  }
  itemImage(t) {
    var e, r;
    return f(t.image) || f((r = (e = t.category) == null ? void 0 : e[0]) == null ? void 0 : r.image) || U;
  }
  render() {
    const t = this.items;
    if (!t.length) return c;
    const e = this.settings, r = I(), s = n(e.section_title), o = n(e.section_subtitle), l = n(e.view_all_text), x = v(e.view_all_url) || "/categories", w = this.shapeValue === "rounded", y = Y(e.show_ring, !0), $ = Math.min(140, Math.max(68, Number(e.item_size) || 108)), k = Number(e.padding_top ?? 32), z = Number(e.padding_bottom ?? 32), _ = [
      `--cs-bg: ${e.section_bg || "#ffffff"}`,
      `--cs-text: ${e.text_color || "#111827"}`,
      `--cs-ring-1: ${e.ring_color || "#111827"}`,
      `--cs-ring-2: ${e.ring_color_2 || "#C9A227"}`,
      `--cs-size: ${$}px`,
      `padding-block-start: ${k}px`,
      `padding-block-end: ${z}px`
    ].join(";");
    return a`
      <section class="cs-section" dir=${r ? "rtl" : "ltr"} style=${_}>
        <div class="cs-container">
          ${s || o || l ? a`
                <div class="cs-header">
                  <div>
                    ${s ? a`<h2 class="cs-title">${s}</h2>` : c}
                    ${o ? a`<p class="cs-subtitle">${o}</p>` : c}
                  </div>
                  ${l ? a`<a class="cs-view-all" href=${x}>
                        <span>${l}</span>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                          <path
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            d=${r ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                          />
                        </svg>
                      </a>` : c}
                </div>
              ` : c}

          <div class="cs-track ${u({ "is-centered": t.length <= 7 })}">
            ${E(
      t,
      (i, g) => `${this.itemTitle(i)}-${g}`,
      (i, g) => {
        const p = this.itemTitle(i), A = this.itemImage(i), h = n(i.badge), C = n(i.badge_bg) || "#111827", L = n(i.badge_text) || "#ffffff";
        return a`
                  <a
                    class="cs-item"
                    href=${this.itemLink(i)}
                    style="--cs-delay:${g * 55}ms"
                  >
                    <div
                      class="cs-ring ${u({
          "has-ring": y,
          "is-rounded": w
        })}"
                    >
                      <div class="cs-avatar">
                        <img
                          src=${A}
                          alt=${p}
                          loading="lazy"
                          decoding="async"
                          @error=${F}
                        />
                      </div>
                      ${h ? a`<span
                            class="cs-badge"
                            style="background:${C};color:${L};"
                            >${h}</span
                          >` : c}
                    </div>
                    ${p ? a`<span class="cs-label">${p}</span>` : c}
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
m.styles = j`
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
let d = m;
X([
  B({ type: Object })
], d.prototype, "config");
typeof d < "u" && d.registerSallaComponent("salla-category-stories");
export {
  d as default
};
