import { LitElement as L, css as P, nothing as d, html as a } from "lit";
import { property as T, state as b } from "lit/decorators.js";
import { classMap as x } from "lit/directives/class-map.js";
import { repeat as I } from "lit/directives/repeat.js";
import { i as D, p as Y, a as h, r as w, t as y, b as z, D as X, h as E } from "./twilight-helpers-C39DaUpP.js";
var O = Object.defineProperty, p = ($, e, t, i) => {
  for (var s = void 0, r = $.length - 1, n; r >= 0; r--)
    (n = $[r]) && (s = n(e, t, s) || s);
  return s && O(e, t, s), s;
};
const k = class k extends L {
  constructor() {
    super(...arguments), this.slideIndex = 0, this.perView = 4, this.dragOffset = 0, this.isDragging = !1, this.mediaMobile = null, this.mediaDesktop = null, this.autoplayId = null, this.pointerStartX = 0, this.pointerStartY = 0, this.isHorizontalDrag = !1, this.didDrag = !1, this.wheelLock = !1, this.onSettingsChanged = () => {
      this.syncPerView(), this.setupAutoplay(), this.requestUpdate();
    }, this.syncPerView = () => {
      var r, n;
      const e = Math.min(8, Math.max(3, Number(this.settings.columns) || 4)), t = this.items.length || e;
      let i = 3;
      (r = this.mediaDesktop) != null && r.matches ? i = Math.min(e, t) : (n = this.mediaMobile) != null && n.matches ? i = Math.min(4, t) : i = Math.min(3, t), this.perView = Math.max(1, i);
      const s = Math.max(0, t - this.perView);
      this.slideIndex > s && (this.slideIndex = s);
    }, this.prevSlide = () => {
      this.slideIndex = Math.max(0, this.slideIndex - 1);
    }, this.nextSlide = () => {
      const e = Math.max(0, this.items.length - this.perView);
      this.slideIndex = Math.min(e, this.slideIndex + 1);
    }, this.onPointerDown = (e) => {
      e.pointerType === "mouse" && e.button !== 0 || (this.isDragging = !0, this.isHorizontalDrag = !1, this.didDrag = !1, this.pointerStartX = e.clientX, this.pointerStartY = e.clientY, this.dragOffset = 0);
    }, this.onPointerMove = (e) => {
      if (!this.isDragging) return;
      const t = e.clientX - this.pointerStartX, i = e.clientY - this.pointerStartY;
      !this.isHorizontalDrag && Math.abs(t) > 6 && Math.abs(t) > Math.abs(i) && (this.isHorizontalDrag = !0, this.didDrag = !0), this.isHorizontalDrag && (this.dragOffset = t);
    }, this.onPointerUp = () => {
      if (this.isDragging) {
        if (this.isDragging = !1, this.isHorizontalDrag) {
          const i = D() ? this.dragOffset : -this.dragOffset;
          i > 40 ? this.nextSlide() : i < -40 && this.prevSlide();
        }
        this.dragOffset = 0, this.isHorizontalDrag = !1, setTimeout(() => {
          this.didDrag = !1;
        }, 50);
      }
    }, this.onTrackWheel = (e) => {
      if (Math.max(0, this.items.length - this.perView) <= 0) return;
      const i = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      Math.abs(i) < 8 || (e.preventDefault(), !this.wheelLock && (this.wheelLock = !0, i > 0 ? this.nextSlide() : this.prevSlide(), setTimeout(() => {
        this.wheelLock = !1;
      }, 360)));
    };
  }
  connectedCallback() {
    super.connectedCallback(), this.mediaMobile = window.matchMedia("(min-width: 640px)"), this.mediaDesktop = window.matchMedia("(min-width: 1024px)"), this.syncPerView(), this.mediaMobile.addEventListener("change", this.syncPerView), this.mediaDesktop.addEventListener("change", this.syncPerView), document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged), this.setupAutoplay();
  }
  disconnectedCallback() {
    var e, t;
    (e = this.mediaMobile) == null || e.removeEventListener("change", this.syncPerView), (t = this.mediaDesktop) == null || t.removeEventListener("change", this.syncPerView), document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged), this.stopAutoplay(), super.disconnectedCallback();
  }
  get settings() {
    return Y(this.config, "category-stories");
  }
  get items() {
    const e = this.settings.items;
    return Array.isArray(e) ? e.filter(
      (t) => {
        var i, s;
        return !!(h(t.title) || (s = (i = t.category) == null ? void 0 : i[0]) != null && s.label || w(t.image));
      }
    ) : [];
  }
  get displayMode() {
    var i;
    const e = this.settings.display_mode;
    let t = "slider";
    return typeof e == "string" ? t = e.trim() : Array.isArray(e) && ((i = e[0]) != null && i.value) && (t = String(e[0].value).trim()), t === "grid" ? "grid" : "slider";
  }
  get shapeValue() {
    var t;
    const e = this.settings.shape;
    return typeof e == "string" ? e : Array.isArray(e) && ((t = e[0]) != null && t.value) ? String(e[0].value) : "circle";
  }
  setupAutoplay() {
    if (this.stopAutoplay(), this.displayMode !== "slider" || !y(this.settings.autoplay, !1)) return;
    const e = Math.max(300, Number(this.settings.slide_speed) || 1e3);
    this.autoplayId = window.setInterval(() => {
      const t = Math.max(0, this.items.length - this.perView);
      t <= 0 || (this.slideIndex = this.slideIndex >= t ? 0 : this.slideIndex + 1);
    }, e + 2200);
  }
  stopAutoplay() {
    this.autoplayId !== null && (clearInterval(this.autoplayId), this.autoplayId = null);
  }
  itemLink(e) {
    var s;
    const t = z(e.url);
    if (t) return t;
    const i = (s = e.category) == null ? void 0 : s[0];
    return i != null && i.value ? `/categories/${i.value}` : "#";
  }
  itemTitle(e) {
    var t, i;
    return h(e.title) || ((i = (t = e.category) == null ? void 0 : t[0]) == null ? void 0 : i.label) || "";
  }
  itemImage(e) {
    var t, i;
    return w(e.image) || w((i = (t = e.category) == null ? void 0 : t[0]) == null ? void 0 : i.image) || X;
  }
  renderStoryCard(e, t, i, s) {
    const r = this.itemTitle(e), n = this.itemImage(e), g = h(e.badge), v = h(e.badge_bg) || "#111827", m = h(e.badge_text) || "#ffffff";
    return a`
      <a
        class="cs-item"
        href=${this.itemLink(e)}
        draggable="false"
        style="--cs-delay:${t * 55}ms"
        @click=${(f) => {
      this.didDrag && f.preventDefault();
    }}
      >
        <div
          class="cs-ring ${x({
      "has-ring": s,
      "is-rounded": i
    })}"
        >
          <div class="cs-avatar">
            <img
              src=${n}
              alt=${r}
              loading="lazy"
              decoding="async"
              @error=${E}
            />
          </div>
          ${g ? a`<span class="cs-badge" style="background:${v};color:${m};"
                >${g}</span
              >` : d}
        </div>
        ${r ? a`<span class="cs-label">${r}</span>` : d}
      </a>
    `;
  }
  render() {
    const e = this.items;
    if (!e.length) return d;
    const t = this.settings, i = D(), s = this.displayMode, r = h(t.section_title), n = h(t.section_subtitle), g = h(t.view_all_text), v = z(t.view_all_url) || "/categories", m = this.shapeValue === "rounded", f = y(t.show_ring, !0), _ = Math.min(140, Math.max(68, Number(t.item_size) || 114)), S = Math.min(8, Math.max(3, Number(t.columns) || 4)), A = Math.max(200, Number(t.slide_speed) || 1e3), u = Math.max(0, e.length - this.perView), M = s === "slider" && y(t.show_arrows, !0) && u > 0, V = i ? 1 : -1, C = [
      `--cs-bg: ${t.section_bg || "#ffffff"}`,
      `--cs-text: ${t.text_color || "#111827"}`,
      `--cs-ring-1: ${t.ring_color || "#111827"}`,
      `--cs-ring-2: ${t.ring_color_2 || "#C9A227"}`,
      `--cs-size: ${_}px`,
      `--cs-cols: ${S}`,
      `--cs-per-view: ${this.perView}`,
      `--cs-speed: ${A}ms`,
      `padding-block-start: ${Number(t.padding_top ?? 32)}px`,
      `padding-block-end: ${Number(t.padding_bottom ?? 32)}px`
    ].join(";");
    return a`
      <section class="cs-section" dir=${i ? "rtl" : "ltr"} style=${C}>
        <div class="cs-container">
          ${r || n || g || M ? a`
                <div class="cs-header">
                  <div>
                    ${r ? a`<h2 class="cs-title">${r}</h2>` : d}
                    ${n ? a`<p class="cs-subtitle">${n}</p>` : d}
                  </div>
                  <div class="cs-header-actions">
                    ${M ? a`
                          <div class="cs-arrows">
                            <button
                              type="button"
                              class="cs-arrow"
                              aria-label="Previous"
                              ?disabled=${this.slideIndex <= 0}
                              @click=${this.prevSlide}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d=${i ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              class="cs-arrow"
                              aria-label="Next"
                              ?disabled=${this.slideIndex >= u}
                              @click=${this.nextSlide}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d=${i ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                                />
                              </svg>
                            </button>
                          </div>
                        ` : d}
                    ${g ? a`<a class="cs-view-all" href=${v}>
                          <span>${g}</span>
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              d=${i ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                            />
                          </svg>
                        </a>` : d}
                  </div>
                </div>
              ` : d}

          ${s === "grid" ? a`
                <div class="cs-grid">
                  ${I(
      e,
      (l, o) => `${this.itemTitle(l)}-${o}`,
      (l, o) => this.renderStoryCard(l, o, m, f)
    )}
                </div>
              ` : a`
                <div
                  class="cs-viewport ${x({ "is-dragging": this.isDragging })}"
                  @pointerdown=${this.onPointerDown}
                  @pointermove=${this.onPointerMove}
                  @pointerup=${this.onPointerUp}
                  @pointercancel=${this.onPointerUp}
                  @wheel=${this.onTrackWheel}
                  @dragstart=${(l) => l.preventDefault()}
                >
                  <div
                    class="cs-slider-track"
                    style="transform: translate3d(calc(${V * this.slideIndex} * ((100% + 14px) / ${this.perView}) + ${this.dragOffset}px), 0, 0);"
                  >
                    ${I(
      e,
      (l, o) => `${this.itemTitle(l)}-${o}`,
      (l, o) => this.renderStoryCard(l, o, m, f)
    )}
                  </div>
                </div>
                ${u > 0 ? a`
                      <div class="cs-dots">
                        ${Array.from({ length: u + 1 }, (l, o) => a`
                          <button
                            type="button"
                            class="cs-dot ${x({ "is-active": o === this.slideIndex })}"
                            aria-label="Slide ${o + 1}"
                            @click=${() => {
      this.slideIndex = o;
    }}
                          ></button>
                        `)}
                      </div>
                    ` : d}
              `}
        </div>
      </section>
    `;
  }
};
k.styles = P`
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
      padding-inline: 0.85rem;
    }

    @media (min-width: 768px) {
      .cs-section {
        padding-inline: 1.25rem;
      }
    }

    .cs-container {
      max-width: 1360px;
      margin: 0 auto;
    }

    .cs-header {
      display: grid;
      grid-template-columns: 1fr;
      align-items: center;
      gap: 0.65rem 1rem;
      margin-bottom: 1.1rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);
    }

    @media (min-width: 560px) {
      .cs-header {
        grid-template-columns: 1fr auto;
        align-items: end;
      }
    }

    .cs-header-actions {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
      flex-shrink: 0;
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
      font-size: 0.9rem;
      opacity: 0.66;
    }

    .cs-view-all {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      font-size: 0.85rem;
      font-weight: 700;
      color: var(--cs-text, #111827);
      text-decoration: none;
      white-space: nowrap;
      padding: 0.45rem 1rem;
      border-radius: 9999px;
      border: 1px solid rgba(0, 0, 0, 0.12);
      transition: background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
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

    .cs-arrows {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
    }

    .cs-arrow {
      width: 38px;
      height: 38px;
      border-radius: 9999px;
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: transparent;
      color: var(--cs-text, #111827);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background-color 0.35s ease, color 0.35s ease, border-color 0.35s ease, opacity 0.3s ease;
    }

    .cs-arrow:hover:not(:disabled) {
      background: var(--cs-text, #111827);
      color: var(--cs-bg, #ffffff);
      border-color: transparent;
    }

    .cs-arrow:disabled {
      opacity: 0.28;
      cursor: not-allowed;
    }

    .cs-arrow svg {
      width: 14px;
      height: 14px;
    }

    /* Slider mode */
    .cs-viewport {
      overflow: hidden;
      padding-block: 0.75rem 0.9rem;
      touch-action: pan-y;
      cursor: grab;
      user-select: none;
      width: min(100%, calc(var(--cs-per-view, 4) * (var(--cs-size, 114px) + 52px)));
      margin-inline: auto;
    }

    .cs-viewport.is-dragging {
      cursor: grabbing;
    }

    .cs-slider-track {
      display: grid;
      grid-auto-flow: column;
      gap: 14px;
      grid-auto-columns: calc((100% - (var(--cs-per-view, 4) - 1) * 14px) / var(--cs-per-view, 4));
      transition: transform var(--cs-speed, 1000ms) cubic-bezier(0.45, 0, 0.55, 1);
      will-change: transform;
    }

    .cs-viewport.is-dragging .cs-slider-track {
      transition: none;
    }

    .cs-slider-track .cs-item {
      padding-inline: 0;
    }

    /* Grid mode */
    .cs-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.9rem 0.45rem;
      padding-block: 0.4rem 0.65rem;
      margin-inline: auto;
    }

    @media (min-width: 640px) {
      .cs-grid {
        grid-template-columns: repeat(4, 1fr);
        gap: 1.15rem 0.75rem;
      }
    }

    @media (min-width: 1024px) {
      .cs-grid {
        grid-template-columns: repeat(var(--cs-cols, 4), 1fr);
        width: min(100%, calc(var(--cs-cols, 4) * (var(--cs-size, 114px) + 32px)));
        gap: 1.25rem 0.85rem;
      }
    }

    .cs-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      text-decoration: none;
      color: inherit;
      position: relative;
      cursor: pointer;
      animation: csFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--cs-delay, 0ms);
    }

    .cs-ring {
      width: 82px;
      height: 82px;
      flex: 0 0 auto;
      padding: 3px;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.08);
      transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1);
      position: relative;
    }

    @media (min-width: 420px) {
      .cs-ring {
        width: 92px;
        height: 92px;
      }
    }

    @media (min-width: 640px) {
      .cs-ring {
        width: var(--cs-size, 114px);
        height: var(--cs-size, 114px);
        padding: 3.5px;
      }
    }

    .cs-ring.has-ring {
      background: conic-gradient(
        from 140deg,
        var(--cs-ring-1, #111827),
        var(--cs-ring-2, #c9a227),
        var(--cs-ring-1, #111827)
      );
    }

    .cs-ring.is-rounded {
      border-radius: 26px;
    }

    .cs-item:hover .cs-ring {
      transform: translateY(-5px) scale(1.03);
    }

    .cs-avatar {
      position: relative;
      width: 100%;
      height: 100%;
      border-radius: inherit;
      background: #f5f5f5;
      overflow: hidden;
    }

    .cs-ring.has-ring .cs-avatar {
      background: var(--cs-bg, #ffffff);
      border: 3px solid var(--cs-bg, #ffffff);
    }

    .cs-avatar img {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      border-radius: inherit;
      display: block;
      pointer-events: none;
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
      padding: 0.2rem 0.7rem;
      border-radius: 9999px;
      font-size: 0.68rem;
      font-weight: 700;
      line-height: 1.3;
      white-space: nowrap;
      border: 2px solid var(--cs-bg, #ffffff);
      z-index: 2;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .cs-item:hover .cs-badge {
      transform: translateX(-50%) translateY(-2px);
    }

    .cs-label {
      margin-top: 0.85rem;
      font-size: 0.92rem;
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

    .cs-dots {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.45rem;
      margin-top: 0.85rem;
    }

    .cs-dot {
      width: 7px;
      height: 7px;
      border-radius: 9999px;
      border: none;
      padding: 0;
      background: rgba(0, 0, 0, 0.18);
      cursor: pointer;
      transition: width 0.45s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.35s ease;
    }

    .cs-dot.is-active {
      width: 22px;
      background: var(--cs-text, #111827);
    }
  `;
let c = k;
p([
  T({ type: Object })
], c.prototype, "config");
p([
  b()
], c.prototype, "slideIndex");
p([
  b()
], c.prototype, "perView");
p([
  b()
], c.prototype, "dragOffset");
p([
  b()
], c.prototype, "isDragging");
typeof c < "u" && c.registerSallaComponent("salla-category-stories");
export {
  c as default
};
