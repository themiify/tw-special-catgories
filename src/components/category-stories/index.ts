import { css, html, LitElement, nothing } from "lit";
import { property, state } from "lit/decorators.js";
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
  display_mode?: Array<{ value?: string }> | string;
  columns?: number;
  slide_speed?: number;
  show_arrows?: boolean | string;
  autoplay?: boolean | string;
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

  @state() private slideIndex = 0;
  @state() private perView = 4;
  @state() private dragOffset = 0;
  @state() private isDragging = false;

  private mediaMobile: MediaQueryList | null = null;
  private mediaDesktop: MediaQueryList | null = null;
  private autoplayId: number | null = null;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private isHorizontalDrag = false;
  private didDrag = false;
  private wheelLock = false;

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

  connectedCallback(): void {
    super.connectedCallback();
    this.mediaMobile = window.matchMedia("(min-width: 640px)");
    this.mediaDesktop = window.matchMedia("(min-width: 1024px)");
    this.syncPerView();
    this.mediaMobile.addEventListener("change", this.syncPerView);
    this.mediaDesktop.addEventListener("change", this.syncPerView);
    document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged);
    this.setupAutoplay();
  }

  disconnectedCallback(): void {
    this.mediaMobile?.removeEventListener("change", this.syncPerView);
    this.mediaDesktop?.removeEventListener("change", this.syncPerView);
    document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged);
    this.stopAutoplay();
    super.disconnectedCallback();
  }

  private onSettingsChanged = (): void => {
    this.syncPerView();
    this.setupAutoplay();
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

  private get displayMode(): "slider" | "grid" {
    const raw = this.settings.display_mode;
    let val = "slider";
    if (typeof raw === "string") val = raw.trim();
    else if (Array.isArray(raw) && raw[0]?.value) val = String(raw[0].value).trim();
    return val === "grid" ? "grid" : "slider";
  }

  private get shapeValue(): string {
    const raw = this.settings.shape;
    if (typeof raw === "string") return raw;
    if (Array.isArray(raw) && raw[0]?.value) return String(raw[0].value);
    return "circle";
  }

  private syncPerView = (): void => {
    const desktopCols = Math.min(8, Math.max(3, Number(this.settings.columns) || 4));
    const total = this.items.length || desktopCols;
    let target = 3;
    if (this.mediaDesktop?.matches) {
      target = Math.min(desktopCols, total);
    } else if (this.mediaMobile?.matches) {
      target = Math.min(4, total);
    } else {
      target = Math.min(3, total);
    }
    this.perView = Math.max(1, target);
    const maxIdx = Math.max(0, total - this.perView);
    if (this.slideIndex > maxIdx) this.slideIndex = maxIdx;
  };

  private setupAutoplay(): void {
    this.stopAutoplay();
    if (this.displayMode !== "slider" || !toBoolean(this.settings.autoplay, false)) return;
    const speed = Math.max(300, Number(this.settings.slide_speed) || 1000);
    this.autoplayId = window.setInterval(() => {
      const maxIdx = Math.max(0, this.items.length - this.perView);
      if (maxIdx <= 0) return;
      this.slideIndex = this.slideIndex >= maxIdx ? 0 : this.slideIndex + 1;
    }, speed + 2200);
  }

  private stopAutoplay(): void {
    if (this.autoplayId !== null) {
      clearInterval(this.autoplayId);
      this.autoplayId = null;
    }
  }

  private prevSlide = (): void => {
    this.slideIndex = Math.max(0, this.slideIndex - 1);
  };

  private nextSlide = (): void => {
    const maxIdx = Math.max(0, this.items.length - this.perView);
    this.slideIndex = Math.min(maxIdx, this.slideIndex + 1);
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    this.isDragging = true;
    this.isHorizontalDrag = false;
    this.didDrag = false;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.dragOffset = 0;
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.pointerStartX;
    const dy = e.clientY - this.pointerStartY;
    if (!this.isHorizontalDrag && Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) {
      this.isHorizontalDrag = true;
      this.didDrag = true;
    }
    if (this.isHorizontalDrag) {
      this.dragOffset = dx;
    }
  };

  private onPointerUp = (): void => {
    if (!this.isDragging) return;
    this.isDragging = false;
    if (this.isHorizontalDrag) {
      const threshold = 40;
      const isRtl = isRtlDocument();
      const delta = isRtl ? this.dragOffset : -this.dragOffset;
      if (delta > threshold) this.nextSlide();
      else if (delta < -threshold) this.prevSlide();
    }
    this.dragOffset = 0;
    this.isHorizontalDrag = false;
    setTimeout(() => {
      this.didDrag = false;
    }, 50);
  };

  private onTrackWheel = (e: WheelEvent): void => {
    const maxIdx = Math.max(0, this.items.length - this.perView);
    if (maxIdx <= 0) return;
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(delta) < 8) return;

    e.preventDefault();
    if (this.wheelLock) return;
    this.wheelLock = true;
    if (delta > 0) this.nextSlide();
    else this.prevSlide();
    setTimeout(() => {
      this.wheelLock = false;
    }, 360);
  };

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

  private renderStoryCard(item: StoryItem, idx: number, isRounded: boolean, showRing: boolean) {
    const label = this.itemTitle(item);
    const img = this.itemImage(item);
    const badge = pickLocalized(item.badge);
    const badgeBg = pickLocalized(item.badge_bg) || "#111827";
    const badgeText = pickLocalized(item.badge_text) || "#ffffff";

    return html`
      <a
        class="cs-item"
        href=${this.itemLink(item)}
        draggable="false"
        style="--cs-delay:${idx * 55}ms"
        @click=${(e: MouseEvent) => {
          if (this.didDrag) e.preventDefault();
        }}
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
            ? html`<span class="cs-badge" style="background:${badgeBg};color:${badgeText};"
                >${badge}</span
              >`
            : nothing}
        </div>
        ${label ? html`<span class="cs-label">${label}</span>` : nothing}
      </a>
    `;
  }

  render() {
    const items = this.items;
    if (!items.length) return nothing;

    const s = this.settings;
    const isRtl = isRtlDocument();
    const mode = this.displayMode;
    const title = pickLocalized(s.section_title);
    const subtitle = pickLocalized(s.section_subtitle);
    const viewAllText = pickLocalized(s.view_all_text);
    const viewAllUrl = resolveTwilightUrl(s.view_all_url) || "/categories";
    const isRounded = this.shapeValue === "rounded";
    const showRing = toBoolean(s.show_ring, true);
    const size = Math.min(140, Math.max(68, Number(s.item_size) || 114));
    const cols = Math.min(8, Math.max(3, Number(s.columns) || 4));
    const speed = Math.max(200, Number(s.slide_speed) || 1000);
    const maxIdx = Math.max(0, items.length - this.perView);
    const showArrows = mode === "slider" && toBoolean(s.show_arrows, true) && maxIdx > 0;
    const translateSign = isRtl ? 1 : -1;

    const style = [
      `--cs-bg: ${s.section_bg || "#ffffff"}`,
      `--cs-text: ${s.text_color || "#111827"}`,
      `--cs-ring-1: ${s.ring_color || "#111827"}`,
      `--cs-ring-2: ${s.ring_color_2 || "#C9A227"}`,
      `--cs-size: ${size}px`,
      `--cs-cols: ${cols}`,
      `--cs-per-view: ${this.perView}`,
      `--cs-speed: ${speed}ms`,
      `padding-block-start: ${Number(s.padding_top ?? 32)}px`,
      `padding-block-end: ${Number(s.padding_bottom ?? 32)}px`,
    ].join(";");

    return html`
      <section class="cs-section" dir=${isRtl ? "rtl" : "ltr"} style=${style}>
        <div class="cs-container">
          ${title || subtitle || viewAllText || showArrows
            ? html`
                <div class="cs-header">
                  <div>
                    ${title ? html`<h2 class="cs-title">${title}</h2>` : nothing}
                    ${subtitle ? html`<p class="cs-subtitle">${subtitle}</p>` : nothing}
                  </div>
                  <div class="cs-header-actions">
                    ${showArrows
                      ? html`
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
                                  d=${isRtl ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              class="cs-arrow"
                              aria-label="Next"
                              ?disabled=${this.slideIndex >= maxIdx}
                              @click=${this.nextSlide}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d=${isRtl ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                                />
                              </svg>
                            </button>
                          </div>
                        `
                      : nothing}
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
                </div>
              `
            : nothing}

          ${mode === "grid"
            ? html`
                <div class="cs-grid">
                  ${repeat(
                    items,
                    (item, idx) => `${this.itemTitle(item)}-${idx}`,
                    (item, idx) => this.renderStoryCard(item, idx, isRounded, showRing)
                  )}
                </div>
              `
            : html`
                <div
                  class="cs-viewport ${classMap({ "is-dragging": this.isDragging })}"
                  @pointerdown=${this.onPointerDown}
                  @pointermove=${this.onPointerMove}
                  @pointerup=${this.onPointerUp}
                  @pointercancel=${this.onPointerUp}
                  @wheel=${this.onTrackWheel}
                  @dragstart=${(e: DragEvent) => e.preventDefault()}
                >
                  <div
                    class="cs-slider-track"
                    style="transform: translate3d(calc(${translateSign * this.slideIndex} * ((100% + 14px) / ${this.perView}) + ${this.dragOffset}px), 0, 0);"
                  >
                    ${repeat(
                      items,
                      (item, idx) => `${this.itemTitle(item)}-${idx}`,
                      (item, idx) => this.renderStoryCard(item, idx, isRounded, showRing)
                    )}
                  </div>
                </div>
                ${maxIdx > 0
                  ? html`
                      <div class="cs-dots">
                        ${Array.from({ length: maxIdx + 1 }, (_, i) => html`
                          <button
                            type="button"
                            class="cs-dot ${classMap({ "is-active": i === this.slideIndex })}"
                            aria-label="Slide ${i + 1}"
                            @click=${() => {
                              this.slideIndex = i;
                            }}
                          ></button>
                        `)}
                      </div>
                    `
                  : nothing}
              `}
        </div>
      </section>
    `;
  }
}
