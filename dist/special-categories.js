import { LitElement as _, css as S, html as o, nothing as n } from "lit";
import { property as T, state as x } from "lit/decorators.js";
import { classMap as h } from "lit/directives/class-map.js";
import { repeat as m } from "lit/directives/repeat.js";
const M = 5;
var A = Object.defineProperty, v = (d, e, t, i) => {
  for (var s = void 0, r = d.length - 1, a; r >= 0; r--)
    (a = d[r]) && (s = a(e, t, s) || s);
  return s && A(e, t, s), s;
};
const z = 768, $ = "https://cdn.salla.network/images/themes/default/placeholder.jpg", I = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500' fill='%23f3f4f6'%3E%3Crect width='400' height='500' fill='%23f3f4f6'/%3E%3Cpath d='M160 210a40 40 0 1 0 80 0 40 40 0 1 0-80 0zm-50 170h180l-55-73-35 44-25-31-65 60z' fill='%239ca3af'/%3E%3C/svg%3E";
function u(d, e = !1) {
  if (d == null || d === "") return e;
  if (typeof d == "boolean") return d;
  if (typeof d == "number") return d !== 0;
  if (typeof d == "string") {
    const t = d.trim().toLowerCase();
    if (t === "true" || t === "1" || t === "yes" || t === "on") return !0;
    if (t === "false" || t === "0" || t === "no" || t === "off") return !1;
  }
  return e;
}
const k = class k extends _ {
  constructor() {
    super(...arguments), this.index = 0, this.perView = 2, this.dragOffset = 0, this.activeTabIndex = 0, this.isPointerDragging = !1, this.pointerStartX = 0, this.pointerStartY = 0, this.isHorizontalSwipe = !1, this.wheelLock = !1, this.mediaQuery = null, this.onSettingsChanged = () => {
      this.syncPerView(), this.requestUpdate();
    }, this.syncPerView = () => {
      const e = this.mediaQuery ? this.mediaQuery.matches : window.innerWidth >= z, t = Number(this.settings.slides_per_view), i = !isNaN(t) && t >= 1 ? Math.min(3, Math.max(1, Math.round(t))) : 2;
      this.perView = e ? i : 1, this.clampIndex();
    }, this.onImageError = (e) => {
      const t = e.currentTarget;
      t && (t.src !== $ && !t.src.startsWith("data:image/svg") ? t.src = $ : t.src !== I && (t.src = I));
    }, this.onHoverImageError = (e) => {
      const t = e.currentTarget;
      if (!t) return;
      t.style.display = "none";
      const i = t.previousElementSibling;
      i && i.classList.remove("has-pair");
    }, this.onBgImageError = (e) => {
      const t = e.currentTarget;
      if (!t) return;
      const i = t.closest("figure");
      i ? i.style.display = "none" : t.style.display = "none";
    };
  }
  get settings() {
    var e;
    if (!this.config) {
      try {
        const t = (e = window == null ? void 0 : window.customComponentsRaw) == null ? void 0 : e["special-categories"];
        if (t != null && t.fields && Array.isArray(t.fields))
          return Object.fromEntries(t.fields.map((i) => [i.id, i.value]));
      } catch {
      }
      return {};
    }
    if (typeof this.config == "string")
      try {
        return JSON.parse(this.config);
      } catch {
        return {};
      }
    return this.config;
  }
  get isHoverActive() {
    const e = this.settings;
    return !u(e.disable_hover, !1);
  }
  get panels() {
    const e = this.settings.panels;
    return Array.isArray(e) ? e.filter(
      (t) => {
        var i;
        return !!(this.panelTitle(t) || (i = t == null ? void 0 : t.category) != null && i.length || this.resolveImage(t.main_image) || this.t(t.button_text));
      }
    ) : [];
  }
  willUpdate(e) {
    super.willUpdate(e), this.syncPerView();
  }
  connectedCallback() {
    super.connectedCallback(), this.mediaQuery = window.matchMedia(`(min-width: ${z}px)`), this.syncPerView(), this.mediaQuery.addEventListener("change", this.syncPerView), window.addEventListener("resize", this.syncPerView), document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged);
  }
  disconnectedCallback() {
    var e;
    (e = this.mediaQuery) == null || e.removeEventListener("change", this.syncPerView), window.removeEventListener("resize", this.syncPerView), document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged), super.disconnectedCallback();
  }
  clampIndex() {
    const e = Math.max(0, this.panels.length - this.perView);
    this.index > e && (this.index = e), this.index < 0 && (this.index = 0);
  }
  next() {
    const e = Math.max(0, this.panels.length - this.perView);
    this.index < e && this.index++;
  }
  prev() {
    this.index > 0 && this.index--;
  }
  get isRTL() {
    return getComputedStyle(this).direction === "rtl";
  }
  onPointerDown(e) {
    var t, i, s;
    (t = e.target) != null && t.closest(".sc-highlights-wrapper, .sc-btn, .sc-arrow, .sc-dot, a, button") || this.panels.length <= this.perView || (this.isPointerDragging = !0, this.pointerStartX = e.clientX, this.pointerStartY = e.clientY, this.isHorizontalSwipe = !1, this.dragOffset = 0, (s = (i = e.currentTarget) == null ? void 0 : i.setPointerCapture) == null || s.call(i, e.pointerId));
  }
  onPointerMove(e) {
    var s, r;
    if (!this.isPointerDragging) return;
    const t = e.clientX - this.pointerStartX, i = e.clientY - this.pointerStartY;
    if (!this.isHorizontalSwipe && (Math.abs(t) > 6 || Math.abs(i) > 6))
      if (Math.abs(t) >= Math.abs(i))
        this.isHorizontalSwipe = !0, (r = (s = this.shadowRoot) == null ? void 0 : s.querySelector(".sc-track")) == null || r.classList.add("is-dragging");
      else {
        this.isPointerDragging = !1;
        return;
      }
    if (this.isHorizontalSwipe) {
      const a = Math.max(0, this.panels.length - this.perView);
      let c = t;
      this.isRTL ? (this.index === 0 && c < 0 && (c *= 0.35), this.index === a && c > 0 && (c *= 0.35)) : (this.index === 0 && c > 0 && (c *= 0.35), this.index === a && c < 0 && (c *= 0.35)), this.dragOffset = c;
    }
  }
  onPointerUp() {
    var e, t;
    this.isPointerDragging && (this.isPointerDragging = !1, (t = (e = this.shadowRoot) == null ? void 0 : e.querySelector(".sc-track")) == null || t.classList.remove("is-dragging"), this.isHorizontalSwipe && Math.abs(this.dragOffset) >= 35 && (this.isRTL ? this.dragOffset > 0 ? this.next() : this.prev() : this.dragOffset < 0 ? this.next() : this.prev()), this.dragOffset = 0, this.pointerStartX = 0, this.pointerStartY = 0, this.isHorizontalSwipe = !1, this.clampIndex());
  }
  onTrackWheel(e) {
    var i;
    if ((i = e.target) != null && i.closest(".sc-highlights-wrapper") || this.panels.length <= this.perView) return;
    const t = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
    Math.abs(t) < 20 || this.wheelLock || (this.wheelLock = !0, setTimeout(() => {
      this.wheelLock = !1;
    }, 350), this.isRTL ? t < 0 ? this.next() : this.prev() : t > 0 ? this.next() : this.prev());
  }
  /**
   * Translates vertical mouse-wheel motion into horizontal scroll for the highlights bar
   * so the user does NOT have to hold Shift to scroll highlights.
   */
  onHighlightsWheel(e) {
    const t = e.currentTarget;
    t && Math.abs(e.deltaY) > Math.abs(e.deltaX) && (t.scrollLeft += e.deltaY, e.preventDefault());
  }
  get trackStyle() {
    const e = this.settings, t = Number(e.gap), i = !isNaN(t) && t >= 0 ? t : 8, s = this.isRTL ? 1 : -1, r = s * this.index * 100 / this.perView, a = s * (this.index * i) / this.perView + this.dragOffset;
    return `gap: ${i}px; transform: translateX(calc(${r}% + ${a}px));`;
  }
  panelStyle() {
    const e = Number(this.settings.gap);
    return `flex-basis: calc((100% - ${(!isNaN(e) && e >= 0 ? e : 8) * (this.perView - 1)}px) / ${this.perView});`;
  }
  sectionStyle() {
    const e = this.settings, t = u(e.enable_custom_height, !1), i = (p, f) => {
      if (p == null || p === "") return f;
      if (typeof p == "string") {
        const b = p.trim();
        if (b.endsWith("vh") || b.endsWith("px") || b.endsWith("%") || b.endsWith("rem"))
          return b;
      }
      const w = Number(p);
      return isNaN(w) || w <= 0 ? f : `${w}vh`;
    }, s = t ? i(e.panel_min_height, "80vh") : "100vh", r = t ? i(e.panel_min_height_mobile, "70vh") : "100vh", a = Number(e.title_size) || 36, c = e.overlay_opacity !== void 0 ? Number(e.overlay_opacity) / 100 : 0.5, y = Number(e.section_padding_top) || 0, l = Number(e.section_padding_bottom) || 0;
    return [
      `--sc-section-bg: ${e.section_bg_color || "#111827"}`,
      `--sc-text: ${e.text_color || "#ffffff"}`,
      `--sc-highlight: ${e.highlight_color || "#ffffff"}`,
      `--sc-btn-bg: ${e.button_bg || "#ffffff"}`,
      `--sc-btn-text: ${e.button_text_color || "#111111"}`,
      `--sc-badge-bg: ${e.badge_bg || "#ffffff"}`,
      `--sc-badge-text: ${e.badge_text_color || "#2b2b2b"}`,
      `--sc-badge-icon: ${e.badge_icon_color || e.badge_text_color || "#2b2b2b"}`,
      `--sc-title-size: ${a / 16}rem`,
      `--sc-image-fit: ${u(e.image_cover, !1) ? "cover" : "contain"}`,
      `--sc-min-height: ${s}`,
      `--sc-min-height-mobile: ${r}`,
      `--sc-overlay-opacity: ${c}`,
      `padding-block-start: ${y}px`,
      `padding-block-end: ${l}px`
    ].join(";");
  }
  /** The builder may deliver localized values as `{ar, en}` — pick the current language. */
  t(e) {
    if (!e) return "";
    if (typeof e == "string") return e;
    const t = (document.documentElement.lang || "ar").slice(0, 2);
    return e[t] || Object.values(e).find(Boolean) || "";
  }
  /**
   * Normalizes URLs from various Twilight formats: plain string, variable-list objects/arrays,
   * category fallbacks, custom external links, etc.
   */
  resolveUrl(e) {
    if (!e) return "";
    if (typeof e == "string") {
      const t = e.trim();
      return t === "#" ? "" : t;
    }
    if (Array.isArray(e)) {
      for (const t of e) {
        const i = this.resolveUrl(t);
        if (i) return i;
      }
      return "";
    }
    if (typeof e == "object") {
      const t = e;
      if (t.url && typeof t.url == "string") return t.url.trim();
      if (t.link && typeof t.link == "string") return t.link.trim();
      if (t.value !== void 0 && t.value !== null) {
        const i = String(t.value).trim(), s = String(t.key || "").trim();
        if (i.startsWith("http://") || i.startsWith("https://") || i.startsWith("/"))
          return i;
        switch (s) {
          case "products":
            return `/products/${i}`;
          case "categories":
            return `/categories/${i}`;
          case "brands":
            return `/brands/${i}`;
          case "pages":
            return `/pages/${i}`;
          case "blog_articles":
            return `/blog/${i}`;
          case "blog_categories":
            return `/blog/categories/${i}`;
          case "offers_link":
            return "/offers";
          case "brands_link":
            return "/brands";
          case "blog_link":
            return "/blog";
          case "custom":
            return i;
          default:
            return i;
        }
      }
    }
    return "";
  }
  resolveImage(e) {
    if (!e) return "";
    if (typeof e == "string") return e.trim();
    if (Array.isArray(e)) {
      for (const t of e) {
        const i = this.resolveImage(t);
        if (i) return i;
      }
      return "";
    }
    if (typeof e == "object") {
      const t = e;
      for (const r of ["url", "src", "secure_url", "cdn_url", "image", "link", "value", "path"]) {
        const a = this.resolveImage(t[r]);
        if (a) return a;
      }
      const i = (document.documentElement.lang || "ar").slice(0, 2), s = this.resolveImage(t[i]);
      if (s) return s;
      for (const r of Object.values(t)) {
        const a = this.resolveImage(r);
        if (a) return a;
      }
    }
    return "";
  }
  resolveMainImage(e) {
    var t, i, s, r;
    return this.resolveImage(e.main_image) || this.resolveImage((i = (t = e.category) == null ? void 0 : t[0]) == null ? void 0 : i.image) || this.resolveImage((r = (s = e.category) == null ? void 0 : s[0]) == null ? void 0 : r.icon) || $;
  }
  /** Resolve a panel link: explicit button_url or button_link wins, otherwise category. */
  panelLink(e) {
    var s;
    const t = this.resolveUrl(e.button_url) || this.resolveUrl(e.button_link);
    if (t) return t;
    const i = (s = e.category) == null ? void 0 : s[0];
    return i != null && i.value ? `/categories/${i.value}` : "";
  }
  panelTitle(e) {
    var t, i;
    return this.t(e.title) || ((i = (t = e.category) == null ? void 0 : t[0]) == null ? void 0 : i.label) || "";
  }
  renderTitle(e) {
    const t = this.panelTitle(e).split(/\s+/).filter(Boolean), i = new Set(
      (this.t(e.highlighted_words) ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean)
    );
    return o`
      <h2 class="sc-title">
        ${t.map(
      (s) => o`<span class=${h({ accent: i.has(s.toLowerCase()) })}
            >${s}</span
          >&nbsp;`
    )}
      </h2>
    `;
  }
  renderButton(e, t) {
    const i = this.t(e.button_text);
    if (!i) return n;
    const s = this.panelLink(e) || "#";
    return o`
      <div class="sc-btn ${t}">
        <a href=${s} aria-label=${i}>
          <span>${i}</span>
        </a>
      </div>
    `;
  }
  panelHighlights(e) {
    const t = [];
    for (let i = 1; i <= M; i++) {
      const s = this.t(e[`highlight_${i}_title`]), r = this.resolveImage(e[`highlight_${i}_icon`]), a = this.resolveUrl(e[`highlight_${i}_url`]) || this.resolveUrl(e[`highlight_${i}_link`]);
      (s || r) && t.push({ title: s, icon: r, link: a });
    }
    return t;
  }
  renderHighlights(e) {
    const t = this.panelHighlights(e);
    return t.length ? o`
      <div class="sc-highlights-wrapper">
        <ul class="sc-highlights" @wheel=${this.onHighlightsWheel}>
          ${m(
      t,
      (i) => `${i.title}-${i.icon}`,
      (i, s) => o`
              <li class="sc-highlight" style="--transition-delay:${0.05 + s * 0.1}s">
                ${i.link ? o`<a class="stretched-link" href=${i.link} aria-label=${i.title ?? ""}></a>` : n}
                ${i.icon ? o`<span
                      class="icon-box"
                      style=${`--sc-icon-url:url('${i.icon}')`}
                      role="img"
                      aria-label=${i.title ?? ""}
                    ></span>` : n}
                <span>${i.title}</span>
              </li>
            `
    )}
        </ul>
      </div>
    ` : n;
  }
  renderMedia(e) {
    const t = this.resolveMainImage(e);
    if (!t) return n;
    const s = this.isHoverActive ? this.resolveImage(e.main_image_hover) : "", r = !!s;
    return o`
      <div class="sc-media">
        <div class="media-card">
          <img
            class="base ${h({ "has-pair": r })}"
            src=${t}
            alt=${this.panelTitle(e)}
            loading="lazy"
            decoding="async"
            @error=${this.onImageError}
          />
          ${r ? o`<img
                class="hovered"
                src=${s}
                alt=${this.panelTitle(e)}
                loading="lazy"
                decoding="async"
                @error=${this.onHoverImageError}
              />` : n}
        </div>
      </div>
    `;
  }
  renderPanel(e, t) {
    const i = this.isHoverActive, s = this.resolveImage(e.bg_image), r = i ? this.resolveImage(e.bg_image_hover) : "", a = this.t(e.bg_color) || "#1F2937";
    return o`
      <div
        class="sc-panel ${h({ "has-bg": !!s, "is-active": t })}"
        style="${this.panelStyle()} background-color: ${a};"
      >
        ${s ? o`<figure class="sc-bg">
              <img src=${s} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
            </figure>` : n}
        ${r ? o`<figure class="sc-bg-hover">
              <img src=${r} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
            </figure>` : n}
        ${s || r ? o`<div class="sc-overlay"></div>` : n}

        <div class="sc-content">
          ${this.t(e.subheading) ? o`<div class="sc-subheading">${this.t(e.subheading)}</div>` : n}
          ${this.panelTitle(e) ? this.renderTitle(e) : n}
          ${this.renderButton(e, "sc-btn-mobile")}
        </div>

        ${this.renderMedia(e)} ${this.renderHighlights(e)}
        ${this.renderButton(e, "sc-btn-desktop")}
      </div>
    `;
  }
  get layoutStyle() {
    const e = this.settings.layout_style;
    let t = "panels";
    return typeof e == "string" ? t = e.trim() : Array.isArray(e) && e[0] && typeof e[0] == "object" ? t = String(e[0].value || "panels").trim() : e && typeof e == "object" && (t = String(e.value || "panels").trim()), t === "all" || t === "panels" || t === "magazine" || t === "accordion" || t === "spotlight" || t === "carousel3d" ? t : "panels";
  }
  renderBgLayers(e) {
    const t = this.isHoverActive, i = this.resolveImage(e.bg_image), s = t ? this.resolveImage(e.bg_image_hover) : "";
    return !i && !s ? n : o`
      ${i ? o`<figure class="sc-bg">
            <img src=${i} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
          </figure>` : n}
      ${s ? o`<figure class="sc-bg-hover">
            <img src=${s} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
          </figure>` : n}
      <div class="sc-overlay"></div>
    `;
  }
  renderAltMedia(e, t) {
    const i = this.resolveMainImage(e), s = this.isHoverActive ? this.resolveImage(e.main_image_hover) : "", r = !!s;
    return o`
      <div class="sc-alt-media sc-stage-floor ${t}">
        <img
          class="base ${h({ "has-pair": r })}"
          src=${i}
          alt=${this.panelTitle(e)}
          loading="lazy"
          decoding="async"
          @error=${this.onImageError}
        />
        ${r ? o`<img
              class="hovered"
              src=${s}
              alt=${this.panelTitle(e)}
              loading="lazy"
              decoding="async"
              @error=${this.onHoverImageError}
            />` : n}
      </div>
    `;
  }
  renderIconHighlights(e) {
    const t = this.panelHighlights(e);
    return t.length ? o`
      <ul class="sc-alt-highlights">
        ${t.map(
      (i) => o`
            <li class="sc-alt-pill">
              ${i.link ? o`<a class="stretched-link" href=${i.link} aria-label=${i.title ?? ""}></a>` : n}
              ${i.icon ? o`<span
                    class="icon-box"
                    style=${`--sc-icon-url:url('${i.icon}')`}
                    role="img"
                    aria-label=${i.title ?? ""}
                  ></span>` : n}
              <span>${i.title}</span>
            </li>
          `
    )}
      </ul>
    ` : n;
  }
  renderAltButton(e) {
    const t = this.t(e.button_text);
    if (!t) return n;
    const i = this.panelLink(e) || "#";
    return o`<a class="sc-alt-btn" href=${i}>${t}</a>`;
  }
  renderMagazine(e) {
    return o`
      <div class="sc-alt-container">
        <div class="sc-magazine" style=${this.panelStyle()}>
          ${m(
      e,
      (t, i) => `${this.panelTitle(t)}-${i}`,
      (t, i) => {
        const s = this.t(t.bg_color) || "#F5F5F5";
        return o`
                <div
                  class="sc-alt-card sc-mag-row ${h({ "is-staggered": i % 2 === 1 })}"
                  style="background-color: ${s};"
                >
                  ${this.renderBgLayers(t)}
                  <div class="sc-mag-head">
                    ${this.t(t.subheading) ? o`<div class="sc-subheading">${this.t(t.subheading)}</div>` : n}
                    ${this.panelTitle(t) ? this.renderTitle(t) : n}
                  </div>
                  <div class="sc-mag-stage">
                    ${this.renderAltMedia(t, "sc-mag-media")}
                  </div>
                  <div class="sc-mag-footer">
                    ${this.renderIconHighlights(t)}
                    ${this.renderAltButton(t)}
                  </div>
                </div>
              `;
      }
    )}
        </div>
      </div>
    `;
  }
  renderAccordion(e) {
    const t = Math.min(this.activeTabIndex, e.length - 1);
    return o`
      <div class="sc-alt-container">
        <div class="sc-accordion" style=${this.panelStyle()}>
          ${m(
      e,
      (i, s) => `${this.panelTitle(i)}-${s}`,
      (i, s) => {
        const r = this.t(i.bg_color) || "#F5F5F5", a = s === t, c = this.panelTitle(i) || `لوحة ${s + 1}`;
        return o`
                <div
                  class="sc-alt-card sc-acc-item ${h({ "is-active": a })}"
                  style="background-color: ${r};"
                  @mouseenter=${() => {
          this.activeTabIndex = s;
        }}
                  @click=${() => {
          this.activeTabIndex = s;
        }}
                >
                  ${this.renderBgLayers(i)}
                  <div class="sc-acc-collapsed-label">
                    <span>${c}</span>
                  </div>
                  <div class="sc-acc-body">
                    <div class="sc-acc-info">
                      ${this.t(i.subheading) ? o`<div class="sc-subheading">${this.t(i.subheading)}</div>` : n}
                      ${this.panelTitle(i) ? this.renderTitle(i) : n}
                      ${this.renderIconHighlights(i)}
                      ${this.renderAltButton(i)}
                    </div>
                    ${this.renderAltMedia(i, "sc-acc-media")}
                  </div>
                </div>
              `;
      }
    )}
        </div>
      </div>
    `;
  }
  renderSpotlight(e) {
    const t = Math.min(this.activeTabIndex, e.length - 1), i = e[t], s = this.t(i.bg_color) || "#F5F5F5";
    return o`
      <div class="sc-alt-container" style=${this.panelStyle()}>
        <div class="sc-spotlight">
          <div class="sc-spot-list" role="tablist">
            ${m(
      e,
      (r, a) => `${this.panelTitle(r)}-${a}`,
      (r, a) => {
        const c = a === t;
        return o`
                  <button
                    type="button"
                    role="tab"
                    aria-selected=${c}
                    class="sc-spot-item ${h({ "is-active": c })}"
                    @click=${() => {
          this.activeTabIndex = a;
        }}
                  >
                    <span class="sc-spot-thumb">
                      <img
                        src=${this.resolveMainImage(r)}
                        alt=${this.panelTitle(r)}
                        loading="lazy"
                        @error=${this.onImageError}
                      />
                    </span>
                    <span class="sc-spot-meta">
                      ${this.t(r.subheading) ? o`<span class="sc-spot-sub">${this.t(r.subheading)}</span>` : n}
                      <span class="sc-spot-title">${this.panelTitle(r) || `لوحة ${a + 1}`}</span>
                    </span>
                  </button>
                `;
      }
    )}
          </div>

          ${m(
      [i],
      () => t,
      (r) => o`
              <div class="sc-alt-card sc-spot-stage" style="background-color: ${s};" role="tabpanel">
                ${this.renderBgLayers(r)}
                <div class="sc-spot-info">
                  ${this.t(r.subheading) ? o`<div class="sc-subheading">${this.t(r.subheading)}</div>` : n}
                  ${this.panelTitle(r) ? this.renderTitle(r) : n}
                  ${this.renderIconHighlights(r)}
                  ${this.renderAltButton(r)}
                </div>
                ${this.renderAltMedia(r, "sc-spot-media")}
              </div>
            `
    )}
        </div>
      </div>
    `;
  }
  renderCarousel3D(e) {
    const t = Math.min(this.activeTabIndex, e.length - 1), i = (t - 1 + e.length) % e.length, s = (t + 1) % e.length, r = e.length >= 3 ? [i, t, s] : e.length === 2 ? [t, s] : [t];
    return o`
      <div class="sc-alt-container sc-coverflow-wrap" style=${this.panelStyle()}>
        <div class="sc-coverflow-track">
          ${m(
      r.map((a, c) => ({ idx: a, pos: c })),
      (a) => `${a.idx}-${a.pos}-${t}`,
      (a) => {
        const { idx: c, pos: y } = a, l = e[c], p = c === t && (e.length !== 2 || y === 0), f = this.t(l.bg_color) || "#F5F5F5";
        return p ? o`
                <div class="sc-alt-card sc-cf-card is-center" style="background-color: ${f};">
                  ${this.renderBgLayers(l)}
                  <div class="sc-cf-info">
                    ${this.t(l.subheading) ? o`<div class="sc-subheading">${this.t(l.subheading)}</div>` : n}
                    ${this.panelTitle(l) ? this.renderTitle(l) : n}
                    ${this.renderIconHighlights(l)}
                    ${this.renderAltButton(l)}
                  </div>
                  ${this.renderAltMedia(l, "sc-cf-media")}
                </div>
              ` : o`
                  <div
                    class="sc-alt-card sc-cf-card is-side"
                    style="background-color: ${f};"
                    @click=${() => {
          this.activeTabIndex = c;
        }}
                  >
                    ${this.renderBgLayers(l)}
                    <div class="sc-cf-side-head">
                      ${this.t(l.subheading) ? o`<div class="sc-subheading">${this.t(l.subheading)}</div>` : n}
                      ${this.panelTitle(l) ? this.renderTitle(l) : n}
                    </div>
                    ${this.renderAltMedia(l, "sc-cf-media")}
                  </div>
                `;
      }
    )}
        </div>

        ${e.length > 1 ? o`
              <div class="sc-cf-nav ${h({ "is-rtl": this.isRTL })}">
                <button
                  type="button"
                  class="sc-cf-arrow is-prev"
                  aria-label="Previous"
                  @click=${() => {
      this.activeTabIndex = i;
    }}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M8.34 5.18H2.06" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" />
                    <path d="M5.05 1.67L1.56 5.16l3.49 3.22" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>

                <div class="sc-cf-dots">
                  ${e.map(
      (a, c) => o`
                      <button
                        type="button"
                        class="sc-cf-dot ${h({ "is-active": c === t })}"
                        aria-label="الانتقال إلى اللوحة ${c + 1}"
                        @click=${() => {
        this.activeTabIndex = c;
      }}
                      ></button>
                    `
    )}
                </div>

                <button
                  type="button"
                  class="sc-cf-arrow is-next"
                  aria-label="Next"
                  @click=${() => {
      this.activeTabIndex = s;
    }}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M1.66 5.18h6.28" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" />
                    <path d="M4.95 1.67l3.49 3.49-3.49 3.22" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>
            ` : n}
      </div>
    `;
  }
  renderPanelsSlider(e) {
    const t = this.settings, i = u(t.show_arrows, !0) && e.length > this.perView, s = u(t.show_dots, !0) && e.length > this.perView, r = Math.max(0, e.length - this.perView);
    return o`
      <div class="sc-slider" @wheel=${this.onTrackWheel}>
        <div
          class="sc-track"
          style=${this.trackStyle}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
          @dragstart=${(a) => a.preventDefault()}
        >
          ${m(
      e,
      (a, c) => `${this.panelTitle(a)}-${this.resolveImage(a.main_image)}-${c}`,
      (a, c) => this.renderPanel(a, c >= this.index && c < this.index + this.perView)
    )}
        </div>

        ${i ? o`
              <div class="sc-controls ${h({ "is-rtl": this.isRTL })}">
                <button
                  type="button"
                  class="sc-arrow"
                  aria-label="Previous"
                  ?disabled=${this.index <= 0}
                  @click=${this.prev}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M8.34 5.18H2.06" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
                    <path
                      d="M5.05 1.67L1.56 5.16l3.49 3.22"
                      stroke="currentColor"
                      stroke-width="1"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  class="sc-arrow"
                  aria-label="Next"
                  ?disabled=${this.index >= r}
                  @click=${this.next}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M1.66 5.18h6.28" stroke="currentColor" stroke-width="1" stroke-linecap="round" />
                    <path
                      d="M4.95 1.67l3.49 3.49-3.49 3.22"
                      stroke="currentColor"
                      stroke-width="1"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                    />
                  </svg>
                </button>
              </div>
            ` : n}

        ${s ? o`
              <div class="sc-dots">
                ${m(
      Array.from({ length: r + 1 }, (a, c) => c),
      (a) => a,
      (a) => o`
                    <button
                      type="button"
                      class="sc-dot ${h({ "is-active": a === this.index })}"
                      aria-label="الانتقال إلى اللوحة ${a + 1}"
                      @click=${() => {
        this.index = a;
      }}
                    ></button>
                  `
    )}
              </div>
            ` : n}
      </div>
    `;
  }
  renderAllShowcase(e) {
    return o`
      <div class="sc-showcase-stack">
        <div class="sc-showcase-block">
          ${this.renderPanelsSlider(e)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderMagazine(e)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderAccordion(e)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderSpotlight(e)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderCarousel3D(e)}
        </div>
      </div>
    `;
  }
  render() {
    const e = this.panels;
    if (!e.length) return n;
    const t = this.layoutStyle;
    let i;
    switch (t) {
      case "all":
        i = this.renderAllShowcase(e);
        break;
      case "magazine":
        i = this.renderMagazine(e);
        break;
      case "accordion":
        i = this.renderAccordion(e);
        break;
      case "spotlight":
        i = this.renderSpotlight(e);
        break;
      case "carousel3d":
        i = this.renderCarousel3D(e);
        break;
      default:
        i = this.renderPanelsSlider(e);
        break;
    }
    return o`
      <div
        class="sc-section ${h({ "sc-no-hover": !this.isHoverActive })}"
        style=${this.sectionStyle()}
      >
        ${i}
      </div>
    `;
  }
};
k.styles = S`
    :host {
      display: block;
      --sc-text: #ffffff;
      --sc-highlight: #ffffff;
      --sc-btn-bg: #ffffff;
      --sc-btn-text: #111111;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    .sc-section {
      position: relative;
      overflow: hidden;
      background-color: var(--sc-section-bg, #111827);
    }

    .sc-slider {
      position: relative;
      overflow: hidden;
    }

    .sc-track {
      display: flex;
      transition: transform 0.45s cubic-bezier(0.22, 0.61, 0.36, 1);
      will-change: transform;
      cursor: grab;
      touch-action: pan-y;
      user-select: none;
      -webkit-user-select: none;
    }

    .sc-track.is-dragging {
      transition: none;
      cursor: grabbing;
    }

    .sc-panel {
      position: relative;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      overflow: hidden;
      min-height: var(--sc-min-height-mobile, 100vh);
      padding-block: 3rem;
      background-color: #1f2937;
      user-select: none;
      -webkit-user-select: none;
    }

    .sc-panel img {
      -webkit-user-drag: none;
      user-drag: none;
      user-select: none;
      -webkit-user-select: none;
      pointer-events: none;
    }

    @media (min-width: 768px) {
      .sc-panel {
        min-height: var(--sc-min-height, 100vh);
        padding-inline: 4rem;
      }

      .sc-panel.has-bg {
        padding-block: 4rem;
      }
    }

    /* ---------- backgrounds ---------- */
    .sc-bg,
    .sc-bg-hover {
      position: absolute;
      inset: 0;
      margin: 0;
      overflow: hidden;
    }

    .sc-bg img,
    .sc-bg-hover img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
    }

    .sc-bg-hover {
      opacity: 0;
    }

    .sc-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(0, 0, 0, 0.55) 0%, rgba(0, 0, 0, 0) 55%);
      opacity: var(--sc-overlay-opacity, 1);
      pointer-events: none;
    }

    /* ---------- content ---------- */
    .sc-content {
      position: relative;
      z-index: 2;
      flex-shrink: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      text-align: center;
      padding: 0;
      color: var(--sc-text);
      margin-block-end: 1.5rem;
    }

    @media (max-width: 767px) {
      .sc-content {
        padding-inline: 1.5rem;
      }
    }

    .sc-subheading {
      font-size: 0.8rem;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }

    .sc-title {
      margin: 0;
      font-size: var(--sc-title-size, 2.25rem);
      line-height: 1.15;
      font-weight: 700;
      transition: 0.5s ease-in-out;
    }

    .sc-title .accent {
      color: var(--sc-highlight);
    }

    /* ---------- media ---------- */
    .sc-media {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      min-height: 0;
      display: flex;
      align-items: flex-end;
      justify-content: center;
      width: 90%;
      margin: 0 auto;
      max-height: 68%;
      overflow: hidden;
    }

    .sc-media .media-card {
      position: relative;
      width: 100%;
      height: 100%;
      overflow: hidden;
    }

    @media (min-width: 768px) {
      .sc-media {
        width: 68%;
      }
    }

    .sc-media img {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      left: 0;
      width: 100%;
      height: 100%;
      object-fit: var(--sc-image-fit, contain);
      transition:
        transform 0.5s cubic-bezier(0.45, 0, 0.55, 1),
        opacity 0.5s cubic-bezier(0.45, 0, 0.55, 1);
    }

    /* ---------- highlights ---------- */
    .sc-highlights-wrapper {
      position: relative;
      z-index: 2;
      padding-inline: 1.5rem;
      margin-block-start: 1rem;
      pointer-events: auto;
      touch-action: pan-x;
    }

    @media (min-width: 768px) {
      .sc-highlights-wrapper {
        position: absolute;
        top: 50%;
        left: 2rem;
        transform: translateY(-50%);
        padding-inline: 0;
        margin-block-start: 0;
        touch-action: auto;
      }
    }

    @media (min-width: 1200px) {
      .sc-highlights-wrapper {
        left: 5rem;
      }
    }

    .sc-highlights {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      gap: 0.25rem;
    }

    @media (max-width: 767px) {
      .sc-highlights {
        flex-direction: row;
        overflow-x: auto;
        -webkit-overflow-scrolling: touch;
        touch-action: pan-x;
        overscroll-behavior-x: contain;
        scrollbar-width: none;
        padding-bottom: 0.25rem;
      }

      .sc-highlights::-webkit-scrollbar {
        display: none;
      }
    }

    @media (min-width: 768px) {
      .sc-highlights {
        flex-direction: column;
      }
    }

    .sc-highlight {
      position: relative;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.4rem;
      flex: 0 0 auto;
      width: max-content;
      padding: 0.45rem 0.7rem;
      border-radius: 0.6rem;
      background: var(--sc-badge-bg, #ffffff);
      color: var(--sc-badge-text, #2b2b2b);
      font-size: 0.85rem;
      line-height: 1.2;
      text-align: center;
      opacity: 1;
      transition: 0.5s ease-in-out;
      pointer-events: auto;
    }

    .sc-highlight .icon-box {
      position: relative;
      width: 1.1rem;
      height: 1.1rem;
      flex-shrink: 0;
      background-color: var(--sc-badge-icon, currentColor);
      -webkit-mask: var(--sc-icon-url) no-repeat center / contain;
      mask: var(--sc-icon-url) no-repeat center / contain;
    }

    @media (min-width: 1200px) {
      .sc-highlight .icon-box {
        width: 1.25rem;
        height: 1.25rem;
      }
    }

    .sc-highlight .stretched-link {
      position: absolute;
      inset: 0;
      z-index: 3;
    }

    /* ---------- button (Clean style without dot) ---------- */
    .sc-btn {
      display: inline-block;
      pointer-events: auto;
    }

    @media (min-width: 768px) {
      .sc-btn {
        margin-top: 1rem;
      }
    }

    .sc-btn a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.55rem 1.1rem;
      border-radius: 0.5rem;
      background: var(--sc-btn-bg, #ffffff);
      border: 1px solid rgba(0, 0, 0, 0.12);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
      color: var(--sc-btn-text);
      text-decoration: none;
      font-weight: 600;
      font-size: 0.95rem;
      position: relative;
      transition: all 0.3s ease;
    }

    .sc-btn a:hover {
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.15);
      transform: translateY(-1px);
    }

    .sc-btn-mobile {
      margin-top: 0.25rem;
    }

    @media (max-width: 767px) {
      .sc-btn-desktop {
        display: none;
      }
    }

    @media (min-width: 768px) {
      .sc-btn-mobile {
        display: none;
      }

      .sc-btn-desktop {
        display: block;
        width: 100%;
        text-align: left;
      }
    }

    /* ---------- arrows ---------- */
    .sc-controls {
      position: absolute;
      inset-inline: 0;
      top: 50%;
      transform: translateY(-50%);
      z-index: 3;
      display: flex;
      justify-content: space-between;
      pointer-events: none;
    }

    @media (min-width: 768px) {
      .sc-controls {
        padding: 0 1.25rem;
      }
    }

    .sc-arrow {
      pointer-events: auto;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      border: 1px solid rgba(0, 0, 0, 0.12);
      background: #fff;
      color: #111;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: opacity 0.2s ease, transform 0.2s ease;
    }

    .sc-arrow:hover:not(:disabled) {
      transform: scale(1.06);
    }

    .sc-arrow:disabled {
      opacity: 0.35;
      cursor: default;
    }

    .sc-arrow svg {
      width: 16px;
      height: 16px;
    }

    .sc-controls.is-rtl .sc-arrow svg {
      transform: scaleX(-1);
    }

    /* ---------- pagination dots ---------- */
    .sc-dots {
      position: absolute;
      bottom: 1.25rem;
      inset-inline: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.5rem;
      z-index: 4;
      pointer-events: none;
    }

    .sc-dot {
      pointer-events: auto;
      width: 10px;
      height: 10px;
      border-radius: 9999px;
      border: 1px solid rgba(255, 255, 255, 0.35);
      background-color: rgba(255, 255, 255, 0.4);
      cursor: pointer;
      padding: 0;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      outline: none;
    }

    .sc-dot:hover {
      background-color: rgba(255, 255, 255, 0.8);
      transform: scale(1.15);
    }

    .sc-dot.is-active {
      width: 28px;
      background-color: var(--sc-highlight, #ffffff);
      border-color: var(--sc-highlight, #ffffff);
    }

    /*
     * MOBILE: Fixed static look with BOTH images visible simultaneously
     * (matching the desktop hover composition, but completely static and touch-friendly).
     */
    @media (max-width: 767px) {
      .sc-media .base.has-pair {
        transform: translateX(-8%);
        opacity: 1;
      }

      .sc-media .hovered {
        transform: translateX(15%);
        opacity: 1;
        display: block !important;
        visibility: visible !important;
      }

      .sc-panel .sc-highlight {
        opacity: 1;
        transform: none;
      }

      .sc-panel .sc-title {
        transform: none;
      }
    }

    /*
     * DESKTOP: Dynamic hover animation on mouse hover (pointer: fine and min-width: 768px).
     */
    @media (min-width: 768px) and (pointer: fine) {
      .sc-highlight {
        opacity: 0;
        transform: translate(-1rem);
        transition-delay: var(--transition-delay, 0.05s);
      }

      .sc-panel:focus-within .sc-highlight,
      .sc-highlight:focus {
        opacity: 1;
        transform: translate(0);
      }

      .sc-media .base {
        transform: none;
      }

      .sc-media .hovered {
        opacity: 0;
        transform: none;
      }

      .sc-bg-hover {
        opacity: 0;
        transition: 0.5s ease-in-out;
      }

      .sc-panel:hover .sc-highlight {
        opacity: 1;
        transform: translate(0);
      }

      .sc-panel:hover .sc-media .base.has-pair {
        transform: translateX(-8%);
      }

      .sc-panel:hover .sc-media .hovered {
        opacity: 1;
        transform: translateX(15%);
      }

      .sc-panel:hover .sc-title {
        transform: scale(1.15);
      }

      .sc-panel:hover .sc-bg-hover {
        opacity: 1;
      }
    }

    /* When hover is disabled in settings, show only single base image centered */
    .sc-no-hover .sc-highlight,
    .sc-no-hover .sc-panel:hover .sc-highlight,
    .sc-no-hover .sc-panel:focus-within .sc-highlight {
      opacity: 1 !important;
      transform: none !important;
    }

    .sc-no-hover .sc-bg-hover,
    .sc-no-hover .sc-panel:hover .sc-bg-hover,
    .sc-no-hover .sc-media .hovered,
    .sc-no-hover .sc-panel:hover .sc-media .hovered {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      transform: none !important;
    }

    .sc-no-hover .sc-media .base,
    .sc-no-hover .sc-media .base.has-pair,
    .sc-no-hover .sc-panel:hover .sc-media .base,
    .sc-no-hover .sc-panel:hover .sc-media .base.has-pair {
      transform: none !important;
      opacity: 1 !important;
    }

    .sc-no-hover .sc-title,
    .sc-no-hover .sc-panel:hover .sc-title {
      transform: none !important;
    }

    /* =====================================================================
       Shared Hover Media Helper for Alternative Layouts
       ===================================================================== */
    .sc-alt-container {
      max-width: 1360px;
      margin: 0 auto;
      padding-inline: 1rem;
    }

    .sc-alt-media {
      position: relative;
      overflow: hidden;
    }

    .sc-alt-media img {
      width: 100%;
      height: 100%;
      object-fit: var(--sc-image-fit, contain);
      display: block;
      transition: transform 0.6s cubic-bezier(0.45, 0, 0.55, 1), opacity 0.55s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-alt-media img.hovered {
      position: absolute;
      inset: 0;
      opacity: 0;
    }

    .sc-alt-card:hover .sc-alt-media img.base.has-pair {
      opacity: 0;
    }

    .sc-alt-card:hover .sc-alt-media img.hovered {
      opacity: 1;
      transform: scale(1.03);
    }

    .sc-alt-card:hover .sc-alt-media img.base:not(.has-pair) {
      transform: scale(1.03);
    }

    .sc-no-hover .sc-alt-card:hover .sc-alt-media img.base.has-pair {
      opacity: 1;
    }

    .sc-no-hover .sc-alt-card:hover .sc-alt-media img.hovered {
      opacity: 0;
      transform: none;
    }

    .sc-no-hover .sc-alt-card:hover .sc-alt-media img.base:not(.has-pair) {
      transform: none;
    }

    /* =====================================================================
       Shared Editorial Highlight Pills (with Icons) & Button
       ===================================================================== */
    .sc-alt-highlights {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .sc-alt-pill {
      position: relative;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.42rem 0.9rem;
      border-radius: 9999px;
      background: var(--sc-badge-bg, #ffffff);
      color: var(--sc-badge-text, #2b2b2b);
      font-size: 0.8rem;
      font-weight: 600;
      border: 1px solid rgba(0, 0, 0, 0.06);
      
      transition: transform 0.45s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-alt-pill:hover {
      transform: translateY(-2px);
      
    }

    .sc-alt-pill .icon-box {
      width: 18px;
      height: 18px;
      flex-shrink: 0;
      background-color: var(--sc-badge-icon, currentColor);
      -webkit-mask: var(--sc-icon-url) no-repeat center / contain;
      mask: var(--sc-icon-url) no-repeat center / contain;
    }

    .sc-alt-pill a.stretched-link {
      position: absolute;
      inset: 0;
      z-index: 1;
    }

    .sc-alt-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.72rem 1.75rem;
      border-radius: 9999px;
      background: var(--sc-btn-bg, #ffffff);
      color: var(--sc-btn-text, #111111);
      text-decoration: none;
      font-size: 0.9rem;
      font-weight: 700;
      border: 1px solid rgba(0, 0, 0, 0.08);
      
      transition: transform 0.45s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-alt-btn:hover {
      transform: translateY(-2px);
      
    }

    .sc-stage-floor {
      position: relative;
    }

    


    .sc-alt-card .sc-title,
    .sc-alt-card .sc-subheading {
      transition: transform 0.5s cubic-bezier(0.45, 0, 0.55, 1), opacity 0.45s ease;
    }

    .sc-alt-card:hover .sc-title {
      transform: translateY(-3px);
    }

    .sc-alt-card:hover .sc-alt-pill {
      transform: translateY(-2px);
    }

    .sc-no-hover .sc-alt-card:hover .sc-title,
    .sc-no-hover .sc-alt-card:hover .sc-alt-pill,
    .sc-no-hover .sc-alt-btn:hover {
      transform: none !important;
    }

    /* =====================================================================
       Variant 2: Editorial Magazine Lookbook (.sc-magazine)
       ===================================================================== */
    .sc-magazine {
      display: grid;
      grid-template-columns: 1fr;
      gap: clamp(1.25rem, 2.5vw, 2rem);
      align-items: start;
    }

    @media (min-width: 860px) {
      .sc-magazine {
        grid-template-columns: repeat(2, 1fr);
      }

      .sc-mag-row.is-staggered {
        margin-top: 3rem;
      }
    }

    .sc-mag-row {
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      border-radius: 28px;
      overflow: hidden;
      min-height: 580px;
      isolation: isolate;
      border: 1px solid rgba(0, 0, 0, 0.06);
      padding: clamp(1.75rem, 3.5vw, 2.75rem) clamp(1.5rem, 3vw, 2.5rem) 0;
      transition: border-color 0.55s cubic-bezier(0.45, 0, 0.55, 1), transform 0.6s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-mag-row:hover {
      border-color: rgba(0, 0, 0, 0.14);
    }

    .sc-mag-head {
      position: relative;
      z-index: 2;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      gap: 0.55rem;
    }

    .sc-mag-meta {
      display: inline-flex;
      align-items: center;
      gap: 0.65rem;
    }

    .sc-mag-index {
      font-size: 0.72rem;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      padding: 0.25rem 0.85rem;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.06);
      color: var(--sc-text, #1a1a1a);
    }

    .sc-mag-divider {
      width: 36px;
      height: 1.5px;
      background: var(--sc-highlight, #c9a227);
      transition: width 0.6s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-mag-row:hover .sc-mag-divider {
      width: 68px;
    }

    .sc-mag-head .sc-title {
      text-align: center;
      font-size: clamp(1.75rem, 3vw, 2.65rem);
      line-height: 1.14;
    }

    .sc-mag-stage {
      position: relative;
      z-index: 1;
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      justify-content: flex-end;
      min-height: 360px;
      margin-top: 1rem;
    }

    .sc-mag-media {
      position: relative;
      width: 100%;
      height: 360px;
    }

    @media (min-width: 860px) {
      .sc-mag-media {
        height: 410px;
      }
    }

    .sc-mag-footer {
      position: relative;
      z-index: 3;
      padding-block: 1rem 1.75rem;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.85rem;
    }

    .sc-mag-footer .sc-alt-highlights {
      justify-content: center;
    }

    /* =====================================================================
       Variant 3: Interactive Expanding Accordion (.sc-accordion)
       ===================================================================== */
    .sc-accordion {
      display: flex;
      flex-direction: column;
      gap: var(--sc-gap, 10px);
    }

    @media (min-width: 860px) {
      .sc-accordion {
        flex-direction: row;
        height: 560px;
        align-items: stretch;
      }
    }

    .sc-acc-item {
      position: relative;
      flex: 1 1 0%;
      min-height: 110px;
      border-radius: 22px;
      overflow: hidden;
      isolation: isolate;
      cursor: pointer;
      border: 1px solid rgba(0, 0, 0, 0.06);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      padding: 1.5rem;
      transition: flex 0.6s cubic-bezier(0.45, 0, 0.55, 1), min-height 0.55s cubic-bezier(0.45, 0, 0.55, 1);
    }

    @media (min-width: 860px) {
      .sc-acc-item {
        min-width: 96px;
        padding: 2rem;
      }

      .sc-acc-item.is-active {
        flex: 2.6 1 0%;
      }
    }

    @media (max-width: 859px) {
      .sc-acc-item.is-active {
        min-height: 460px;
      }
    }

    .sc-acc-collapsed-label {
      position: relative;
      z-index: 3;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      font-weight: 800;
      font-size: 1.1rem;
      color: var(--sc-text, #1a1a1a);
      transition: opacity 0.45s cubic-bezier(0.45, 0, 0.55, 1);
    }

    @media (min-width: 860px) {
      .sc-acc-item.is-active .sc-acc-collapsed-label {
        opacity: 0;
        pointer-events: none;
        position: absolute;
      }
    }

    .sc-acc-body {
      position: relative;
      z-index: 2;
      display: grid;
      grid-template-columns: 1fr;
      gap: 1rem;
      height: 100%;
      opacity: 0;
      transform: translateY(10px);
      pointer-events: none;
      transition: opacity 0.35s ease 0.1s, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1) 0.1s;
    }

    @media (min-width: 860px) {
      .sc-acc-body {
        grid-template-columns: 1fr 0.95fr;
        align-items: center;
      }
    }

    .sc-acc-item.is-active .sc-acc-body {
      opacity: 1;
      transform: translateY(0);
      pointer-events: auto;
    }

    .sc-acc-info {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 0.9rem;
    }

    .sc-acc-info .sc-title {
      text-align: start;
      font-size: clamp(1.5rem, 2.6vw, 2.3rem);
      line-height: 1.18;
    }

    .sc-acc-media {
      height: 100%;
      min-height: 240px;
      max-height: 440px;
    }

    /* =====================================================================
       Variant 4: Spotlight Switcher (.sc-spotlight)
       ===================================================================== */
    .sc-spotlight {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.25rem;
      align-items: stretch;
    }

    @media (min-width: 900px) {
      .sc-spotlight {
        grid-template-columns: 360px 1fr;
      }
    }

    .sc-spot-list {
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      justify-content: center;
      padding: 0.85rem;
      border-radius: 26px;
      background: rgba(0, 0, 0, 0.025);
      border: 1px solid rgba(0, 0, 0, 0.06);
    }

    .sc-spot-item {
      appearance: none;
      width: 100%;
      text-align: start;
      font-family: inherit;
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 0.9rem 1rem;
      border-radius: 18px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--sc-text, #1a1a1a);
      cursor: pointer;
      position: relative;
      overflow: hidden;
      transition: transform 0.5s cubic-bezier(0.45, 0, 0.55, 1), background-color 0.45s cubic-bezier(0.45, 0, 0.55, 1), border-color 0.45s ease;
    }

    .sc-spot-item:hover {
      background: rgba(255, 255, 255, 0.75);
      border-color: rgba(0, 0, 0, 0.08);
    }

    .sc-spot-item.is-active {
      background: #ffffff;
      border-color: rgba(0, 0, 0, 0.1);
    }

    .sc-spot-item.is-active::before {
      content: "";
      position: absolute;
      inset-inline-start: 0;
      top: 18%;
      bottom: 18%;
      width: 3px;
      border-radius: 9999px;
      background: var(--sc-highlight, #c9a227);
    }

    .sc-spot-num {
      font-size: 0.72rem;
      font-weight: 800;
      opacity: 0.45;
      min-width: 1.4rem;
    }

    .sc-spot-item.is-active .sc-spot-num {
      opacity: 1;
      color: var(--sc-highlight, #c9a227);
    }

    .sc-spot-thumb {
      width: 58px;
      height: 58px;
      border-radius: 14px;
      overflow: hidden;
      flex-shrink: 0;
      background: rgba(0, 0, 0, 0.04);
    }

    .sc-spot-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: top center;
      display: block;
      transition: transform 0.5s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-spot-item:hover .sc-spot-thumb img {
      transform: scale(1.06);
    }

    .sc-spot-meta {
      display: flex;
      flex-direction: column;
      gap: 0.15rem;
      min-width: 0;
    }

    .sc-spot-sub {
      font-size: 0.75rem;
      opacity: 0.7;
    }

    .sc-spot-title {
      font-size: 1.02rem;
      font-weight: 700;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    @keyframes scSpotInfoIn {
      0% {
        opacity: 0;
        transform: translateY(14px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes scSpotMediaIn {
      0% {
        opacity: 0;
        transform: scale(0.96);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    .sc-spot-stage {
      position: relative;
      border-radius: 28px;
      overflow: hidden;
      isolation: isolate;
      min-height: 520px;
      display: grid;
      grid-template-columns: 1fr;
      border: 1px solid rgba(0, 0, 0, 0.06);
      transition: background-color 0.6s cubic-bezier(0.45, 0, 0.55, 1);
    }

    @media (min-width: 768px) {
      .sc-spot-stage {
        grid-template-columns: 1.05fr 0.95fr;
      }
    }

    .sc-spot-info {
      position: relative;
      z-index: 2;
      padding: clamp(2rem, 4.5vw, 3.5rem);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      gap: 1.15rem;
      animation: scSpotInfoIn 0.55s cubic-bezier(0.45, 0, 0.55, 1) both;
    }

    .sc-spot-info .sc-title {
      text-align: start;
      font-size: clamp(1.7rem, 3vw, 2.6rem);
      line-height: 1.18;
    }

    .sc-spot-media {
      position: relative;
      z-index: 1;
      min-height: 380px;
      height: 100%;
      padding: 2rem 2rem 0;
      animation: scSpotMediaIn 0.6s cubic-bezier(0.45, 0, 0.55, 1) both;
    }

    /* =====================================================================
       Variant 5: Perspective Coverflow (.sc-coverflow)
       ===================================================================== */
    @keyframes scCfEnter {
      0% {
        opacity: 0.35;
        transform: scale(0.965);
      }
      100% {
        opacity: 1;
        transform: scale(1);
      }
    }

    .sc-coverflow-wrap {
      position: relative;
      padding-block: 0.5rem 1rem;
    }

    .sc-coverflow-track {
      display: flex;
      align-items: stretch;
      justify-content: center;
      gap: 1.15rem;
    }

    .sc-cf-card {
      position: relative;
      flex: 1 1 100%;
      max-width: 960px;
      border-radius: 28px;
      overflow: hidden;
      isolation: isolate;
      min-height: 500px;
      display: grid;
      grid-template-columns: 1fr;
      border: 1px solid rgba(0, 0, 0, 0.06);
      transition: flex 0.65s cubic-bezier(0.45, 0, 0.55, 1), opacity 0.6s cubic-bezier(0.45, 0, 0.55, 1), transform 0.65s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-cf-card.is-center {
      animation: scCfEnter 0.65s cubic-bezier(0.45, 0, 0.55, 1) both;
    }

    @media (min-width: 768px) {
      .sc-cf-card {
        grid-template-columns: 1.05fr 0.95fr;
      }
    }

    .sc-cf-card.is-side {
      display: none;
    }

    @media (min-width: 1024px) {
      .sc-cf-card.is-center {
        flex: 0 0 72%;
      }

      .sc-cf-card.is-side {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        flex: 0 0 24%;
        min-height: 500px;
        opacity: 0.58;
        transform: scale(0.94);
        cursor: pointer;
        padding: 1.5rem;
      }

      .sc-cf-card.is-side:hover {
        opacity: 0.88;
        transform: scale(0.965);
      }

      .sc-cf-card.is-side .sc-cf-side-head {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        gap: 0.3rem;
      }

      .sc-cf-card.is-side .sc-title {
        font-size: 1.35rem;
        line-height: 1.2;
      }

      .sc-cf-card.is-side .sc-cf-media {
        min-height: 310px;
        padding: 0.5rem 0 0;
      }
    }

    .sc-cf-info {
      position: relative;
      z-index: 2;
      padding: clamp(2rem, 4.5vw, 3.5rem);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      gap: 1.1rem;
    }

    .sc-cf-info .sc-title {
      text-align: start;
      font-size: clamp(1.65rem, 2.9vw, 2.55rem);
      line-height: 1.18;
    }

    .sc-cf-media {
      position: relative;
      z-index: 1;
      min-height: 360px;
      height: 100%;
      padding: 2rem 2rem 0;
    }

    .sc-cf-nav {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 1rem;
      margin-top: 1.5rem;
    }

    .sc-cf-nav.is-rtl {
      flex-direction: row-reverse;
    }

    .sc-cf-arrow {
      width: 44px;
      height: 44px;
      border-radius: 9999px;
      border: 1px solid rgba(0, 0, 0, 0.14);
      background: var(--sc-btn-bg, #ffffff);
      color: var(--sc-btn-text, #111827);
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: transform 0.45s cubic-bezier(0.45, 0, 0.55, 1), background-color 0.4s ease, color 0.4s ease, border-color 0.4s ease;
    }

    .sc-cf-arrow svg {
      width: 14px;
      height: 14px;
      transition: transform 0.45s cubic-bezier(0.45, 0, 0.55, 1);
    }

    .sc-cf-arrow:hover {
      background: var(--sc-text, #111827);
      color: #ffffff;
      border-color: transparent;
    }

    .sc-cf-arrow.is-prev:hover svg {
      transform: translateX(-2px);
    }

    .sc-cf-arrow.is-next:hover svg {
      transform: translateX(2px);
    }

    .sc-cf-dots {
      display: inline-flex;
      align-items: center;
      gap: 0.45rem;
      padding: 0.4rem 0.85rem;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(0, 0, 0, 0.06);
    }

    .sc-cf-dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      border: none;
      padding: 0;
      background: rgba(0, 0, 0, 0.2);
      cursor: pointer;
      transition: width 0.45s cubic-bezier(0.45, 0, 0.55, 1), background-color 0.4s ease;
    }

    .sc-cf-dot.is-active {
      width: 24px;
      background: var(--sc-text, #111827);
    }

    /* =====================================================================
       Showcase All Mode (.sc-showcase-stack)
       ===================================================================== */
    .sc-showcase-stack {
      display: flex;
      flex-direction: column;
      gap: clamp(3rem, 6vw, 5rem);
    }

    .sc-showcase-block {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .sc-showcase-label {
      max-width: 1360px;
      width: 100%;
      margin: 0 auto;
      padding-inline: 1rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 0.9rem;
      font-weight: 700;
      opacity: 0.65;
    }

    .sc-showcase-label::after {
      content: "";
      flex: 1 1 auto;
      height: 1px;
      background: currentColor;
      opacity: 0.15;
    }
  `;
let g = k;
v([
  T({ type: Object })
], g.prototype, "config");
v([
  x()
], g.prototype, "index");
v([
  x()
], g.prototype, "perView");
v([
  x()
], g.prototype, "dragOffset");
v([
  x()
], g.prototype, "activeTabIndex");
typeof g < "u" && g.registerSallaComponent("salla-special-categories");
export {
  g as default
};
