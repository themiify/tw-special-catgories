import { css, html, LitElement, nothing, type PropertyValues } from "lit";
import { property, state } from "lit/decorators.js";
import { classMap } from "lit/directives/class-map.js";
import { repeat } from "lit/directives/repeat.js";
import type { HighlightConfig, LayoutStyle, LocalizedValue, PanelConfig, SpecialCategoriesConfig } from "./types";
import { MAX_HIGHLIGHTS } from "./types";

const DESKTOP_BREAKPOINT = 768;
const DEFAULT_FALLBACK_IMAGE = "https://cdn.salla.network/images/themes/default/placeholder.jpg";
const SVG_FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 500' fill='%23f3f4f6'%3E%3Crect width='400' height='500' fill='%23f3f4f6'/%3E%3Cpath d='M160 210a40 40 0 1 0 80 0 40 40 0 1 0-80 0zm-50 170h180l-55-73-35 44-25-31-65 60z' fill='%239ca3af'/%3E%3C/svg%3E";

function toBoolean(val: unknown, defaultValue = false): boolean {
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

/**
 * Special Categories — fully data-driven collection panels.
 * Every piece of content/style comes from the Twilight bundle JSON `config`,
 * there is no static data inside the component.
 */
export default class SpecialCategories extends LitElement {
  @property({ type: Object }) config?: SpecialCategoriesConfig | string;

  @state() private index = 0;
  @state() private perView = 2;
  @state() private dragOffset = 0;
  @state() private activeTabIndex = 0;

  private isPointerDragging = false;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private isHorizontalSwipe = false;
  private wheelLock = false;
  private mediaQuery: MediaQueryList | null = null;

  static styles = css`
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

  private get settings(): SpecialCategoriesConfig {
    if (!this.config) {
      try {
        const raw = (window as unknown as { customComponentsRaw?: Record<string, { fields?: Array<{ id: string; value: unknown }> }> })?.customComponentsRaw?.["special-categories"];
        if (raw?.fields && Array.isArray(raw.fields)) {
          return Object.fromEntries(raw.fields.map(f => [f.id, f.value])) as SpecialCategoriesConfig;
        }
      } catch {}
      return {};
    }
    if (typeof this.config === "string") {
      try {
        return JSON.parse(this.config) as SpecialCategoriesConfig;
      } catch {
        return {};
      }
    }
    return this.config;
  }

  private get isHoverActive(): boolean {
    const s = this.settings;
    return !toBoolean(s.disable_hover, false);
  }

  private get panels(): PanelConfig[] {
    const raw = this.settings.panels;
    if (!Array.isArray(raw)) return [];
    return raw.filter(
      (panel) =>
        Boolean(
          this.panelTitle(panel) ||
          panel?.category?.length ||
          this.resolveImage(panel.main_image) ||
          this.t(panel.button_text)
        )
    );
  }

  protected willUpdate(changedProperties: PropertyValues): void {
    super.willUpdate(changedProperties);
    this.syncPerView();
  }

  connectedCallback(): void {
    super.connectedCallback();
    this.mediaQuery = window.matchMedia(`(min-width: ${DESKTOP_BREAKPOINT}px)`);
    this.syncPerView();
    this.mediaQuery.addEventListener("change", this.syncPerView);
    window.addEventListener("resize", this.syncPerView);
    document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged);
  }

  disconnectedCallback(): void {
    this.mediaQuery?.removeEventListener("change", this.syncPerView);
    window.removeEventListener("resize", this.syncPerView);
    document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged);
    super.disconnectedCallback();
  }

  private onSettingsChanged = (): void => {
    this.syncPerView();
    this.requestUpdate();
  };

  private syncPerView = (): void => {
    const isDesktop = this.mediaQuery ? this.mediaQuery.matches : window.innerWidth >= DESKTOP_BREAKPOINT;
    const rawVal = Number(this.settings.slides_per_view);
    const desktop = !isNaN(rawVal) && rawVal >= 1 ? Math.min(3, Math.max(1, Math.round(rawVal))) : 2;
    // On mobile, perView is always fixed to 1 slide per view
    this.perView = isDesktop ? desktop : 1;
    this.clampIndex();
  };

  private clampIndex(): void {
    const max = Math.max(0, this.panels.length - this.perView);
    if (this.index > max) this.index = max;
    if (this.index < 0) this.index = 0;
  }

  private next(): void {
    const max = Math.max(0, this.panels.length - this.perView);
    if (this.index < max) this.index++;
  }

  private prev(): void {
    if (this.index > 0) this.index--;
  }

  private get isRTL(): boolean {
    return getComputedStyle(this).direction === "rtl";
  }

  private onPointerDown(event: PointerEvent): void {
    // Ignore pointer events on interactive elements so drag doesn't hijack badges, buttons, dots, or scroll
    if ((event.target as HTMLElement)?.closest(".sc-highlights-wrapper, .sc-btn, .sc-arrow, .sc-dot, a, button")) {
      return;
    }
    if (this.panels.length <= this.perView) return;

    this.isPointerDragging = true;
    this.pointerStartX = event.clientX;
    this.pointerStartY = event.clientY;
    this.isHorizontalSwipe = false;
    this.dragOffset = 0;

    (event.currentTarget as HTMLElement | null)?.setPointerCapture?.(event.pointerId);
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.isPointerDragging) return;

    const deltaX = event.clientX - this.pointerStartX;
    const deltaY = event.clientY - this.pointerStartY;

    if (!this.isHorizontalSwipe) {
      if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
        if (Math.abs(deltaX) >= Math.abs(deltaY)) {
          this.isHorizontalSwipe = true;
          this.shadowRoot?.querySelector(".sc-track")?.classList.add("is-dragging");
        } else {
          // Vertical gesture — allow normal page scroll
          this.isPointerDragging = false;
          return;
        }
      }
    }

    if (this.isHorizontalSwipe) {
      const maxIndex = Math.max(0, this.panels.length - this.perView);
      let offset = deltaX;
      // Rubber-banding when pulling past edges
      if (this.isRTL) {
        if (this.index === 0 && offset < 0) offset *= 0.35;
        if (this.index === maxIndex && offset > 0) offset *= 0.35;
      } else {
        if (this.index === 0 && offset > 0) offset *= 0.35;
        if (this.index === maxIndex && offset < 0) offset *= 0.35;
      }
      this.dragOffset = offset;
    }
  }

  private onPointerUp(): void {
    if (!this.isPointerDragging) return;
    this.isPointerDragging = false;
    this.shadowRoot?.querySelector(".sc-track")?.classList.remove("is-dragging");

    if (this.isHorizontalSwipe) {
      const threshold = 35;
      if (Math.abs(this.dragOffset) >= threshold) {
        if (this.isRTL) {
          if (this.dragOffset > 0) {
            this.next();
          } else {
            this.prev();
          }
        } else {
          if (this.dragOffset < 0) {
            this.next();
          } else {
            this.prev();
          }
        }
      }
    }

    this.dragOffset = 0;
    this.pointerStartX = 0;
    this.pointerStartY = 0;
    this.isHorizontalSwipe = false;
    this.clampIndex();
  }

  private onTrackWheel(event: WheelEvent): void {
    if ((event.target as HTMLElement)?.closest(".sc-highlights-wrapper")) return;
    if (this.panels.length <= this.perView) return;

    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY)
      ? event.deltaX
      : (event.shiftKey ? event.deltaY : 0);

    if (Math.abs(delta) < 20) return;

    if (this.wheelLock) return;
    this.wheelLock = true;
    setTimeout(() => {
      this.wheelLock = false;
    }, 350);

    if (this.isRTL) {
      if (delta < 0) this.next();
      else this.prev();
    } else {
      if (delta > 0) this.next();
      else this.prev();
    }
  }

  /**
   * Translates vertical mouse-wheel motion into horizontal scroll for the highlights bar
   * so the user does NOT have to hold Shift to scroll highlights.
   */
  private onHighlightsWheel(event: WheelEvent): void {
    const el = event.currentTarget as HTMLElement | null;
    if (!el) return;
    if (Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
      el.scrollLeft += event.deltaY;
      event.preventDefault();
    }
  }

  private get trackStyle(): string {
    const s = this.settings;
    const rawGap = Number(s.gap);
    const gap = !isNaN(rawGap) && rawGap >= 0 ? rawGap : 8;
    const dir = this.isRTL ? 1 : -1;
    const percent = (dir * this.index * 100) / this.perView;
    const px = (dir * (this.index * gap)) / this.perView + this.dragOffset;
    return `gap: ${gap}px; transform: translateX(calc(${percent}% + ${px}px));`;
  }

  private panelStyle(): string {
    const rawGap = Number(this.settings.gap);
    const gap = !isNaN(rawGap) && rawGap >= 0 ? rawGap : 8;
    return `flex-basis: calc((100% - ${gap * (this.perView - 1)}px) / ${this.perView});`;
  }

  private sectionStyle(): string {
    const s = this.settings;
    const customHeight = toBoolean(s.enable_custom_height, false);

    const formatHeight = (val: unknown, fallback: string): string => {
      if (val === undefined || val === null || val === "") return fallback;
      if (typeof val === "string") {
        const trimmed = val.trim();
        if (trimmed.endsWith("vh") || trimmed.endsWith("px") || trimmed.endsWith("%") || trimmed.endsWith("rem")) {
          return trimmed;
        }
      }
      const num = Number(val);
      if (isNaN(num) || num <= 0) return fallback;
      return `${num}vh`;
    };

    const desktopHeight = customHeight ? formatHeight(s.panel_min_height, "80vh") : "100vh";
    const mobileHeight = customHeight ? formatHeight(s.panel_min_height_mobile, "70vh") : "100vh";

    const titleSize = Number(s.title_size) || 36;
    const overlayOpacity = s.overlay_opacity !== undefined ? Number(s.overlay_opacity) / 100 : 0.5;
    const paddingTop = Number(s.section_padding_top) || 0;
    const paddingBottom = Number(s.section_padding_bottom) || 0;

    return [
      `--sc-section-bg: ${s.section_bg_color || "#111827"}`,
      `--sc-text: ${s.text_color || "#ffffff"}`,
      `--sc-highlight: ${s.highlight_color || "#ffffff"}`,
      `--sc-btn-bg: ${s.button_bg || "#ffffff"}`,
      `--sc-btn-text: ${s.button_text_color || "#111111"}`,
      `--sc-badge-bg: ${s.badge_bg || "#ffffff"}`,
      `--sc-badge-text: ${s.badge_text_color || "#2b2b2b"}`,
      `--sc-badge-icon: ${s.badge_icon_color || s.badge_text_color || "#2b2b2b"}`,
      `--sc-title-size: ${titleSize / 16}rem`,
      `--sc-image-fit: ${toBoolean(s.image_cover, false) ? "cover" : "contain"}`,
      `--sc-min-height: ${desktopHeight}`,
      `--sc-min-height-mobile: ${mobileHeight}`,
      `--sc-overlay-opacity: ${overlayOpacity}`,
      `padding-block-start: ${paddingTop}px`,
      `padding-block-end: ${paddingBottom}px`,
    ].join(";");
  }

  /** The builder may deliver localized values as `{ar, en}` — pick the current language. */
  private t(value: LocalizedValue | undefined): string {
    if (!value) return "";
    if (typeof value === "string") return value;
    const lang = (document.documentElement.lang || "ar").slice(0, 2);
    return value[lang] || Object.values(value).find(Boolean) || "";
  }

  /**
   * Normalizes URLs from various Twilight formats: plain string, variable-list objects/arrays,
   * category fallbacks, custom external links, etc.
   */
  private resolveUrl(value: unknown): string {
    if (!value) return "";
    if (typeof value === "string") {
      const trimmed = value.trim();
      return trimmed === "#" ? "" : trimmed;
    }

    if (Array.isArray(value)) {
      for (const item of value) {
        const resolved = this.resolveUrl(item);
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
            return val;
          default:
            return val;
        }
      }
    }

    return "";
  }

  private resolveImage(value: unknown): string {
    if (!value) return "";
    if (typeof value === "string") return value.trim();
    if (Array.isArray(value)) {
      for (const item of value) {
        const url = this.resolveImage(item);
        if (url) return url;
      }
      return "";
    }
    if (typeof value === "object") {
      const obj = value as Record<string, unknown>;
      for (const key of ["url", "src", "secure_url", "cdn_url", "image", "link", "value", "path"]) {
        const url = this.resolveImage(obj[key]);
        if (url) return url;
      }
      const lang = (document.documentElement.lang || "ar").slice(0, 2);
      const localized = this.resolveImage(obj[lang]);
      if (localized) return localized;
      for (const nested of Object.values(obj)) {
        const url = this.resolveImage(nested);
        if (url) return url;
      }
    }
    return "";
  }

  private resolveMainImage(panel: PanelConfig): string {
    return (
      this.resolveImage(panel.main_image) ||
      this.resolveImage(panel.category?.[0]?.image) ||
      this.resolveImage(panel.category?.[0]?.icon) ||
      DEFAULT_FALLBACK_IMAGE
    );
  }

  private onImageError = (event: Event): void => {
    const img = event.currentTarget as HTMLImageElement;
    if (!img) return;
    if (img.src !== DEFAULT_FALLBACK_IMAGE && !img.src.startsWith("data:image/svg")) {
      img.src = DEFAULT_FALLBACK_IMAGE;
    } else if (img.src !== SVG_FALLBACK_IMAGE) {
      img.src = SVG_FALLBACK_IMAGE;
    }
  };

  private onHoverImageError = (event: Event): void => {
    const img = event.currentTarget as HTMLImageElement;
    if (!img) return;
    img.style.display = "none";
    const baseImg = img.previousElementSibling as HTMLElement | null;
    if (baseImg) {
      baseImg.classList.remove("has-pair");
    }
  };

  private onBgImageError = (event: Event): void => {
    const img = event.currentTarget as HTMLImageElement;
    if (!img) return;
    const figure = img.closest("figure");
    if (figure) {
      figure.style.display = "none";
    } else {
      img.style.display = "none";
    }
  };

  /** Resolve a panel link: explicit button_url or button_link wins, otherwise category. */
  private panelLink(panel: PanelConfig): string {
    const explicit = this.resolveUrl(panel.button_url) || this.resolveUrl(panel.button_link);
    if (explicit) return explicit;
    const category = panel.category?.[0];
    if (category?.value) return `/categories/${category.value}`;
    return "";
  }

  private panelTitle(panel: PanelConfig): string {
    return this.t(panel.title) || panel.category?.[0]?.label || "";
  }

  private renderTitle(panel: PanelConfig) {
    const words = this.panelTitle(panel).split(/\s+/).filter(Boolean);
    const highlighted = new Set(
      (this.t(panel.highlighted_words) ?? "")
        .split(",")
        .map((word) => word.trim().toLowerCase())
        .filter(Boolean)
    );

    return html`
      <h2 class="sc-title">
        ${words.map(
          (word) => html`<span class=${classMap({ accent: highlighted.has(word.toLowerCase()) })}
            >${word}</span
          >&nbsp;`
        )}
      </h2>
    `;
  }

  private renderButton(panel: PanelConfig, extraClass: string) {
    const label = this.t(panel.button_text);
    if (!label) return nothing;
    const link = this.panelLink(panel) || "#";
    return html`
      <div class="sc-btn ${extraClass}">
        <a href=${link} aria-label=${label}>
          <span>${label}</span>
        </a>
      </div>
    `;
  }

  private panelHighlights(panel: PanelConfig): HighlightConfig[] {
    const highlights: HighlightConfig[] = [];
    for (let i = 1; i <= MAX_HIGHLIGHTS; i++) {
      const title = this.t(panel[`highlight_${i}_title` as keyof PanelConfig] as string | undefined);
      const icon = this.resolveImage(panel[`highlight_${i}_icon` as keyof PanelConfig]);
      const link =
        this.resolveUrl(panel[`highlight_${i}_url` as keyof PanelConfig]) ||
        this.resolveUrl(panel[`highlight_${i}_link` as keyof PanelConfig]);
      if (title || icon) highlights.push({ title, icon, link });
    }
    return highlights;
  }

  private renderHighlights(panel: PanelConfig) {
    const highlights = this.panelHighlights(panel);
    if (!highlights.length) return nothing;
    return html`
      <div class="sc-highlights-wrapper">
        <ul class="sc-highlights" @wheel=${this.onHighlightsWheel}>
          ${repeat(
            highlights,
            (item) => `${item.title}-${item.icon}`,
            (item, i) => html`
              <li class="sc-highlight" style="--transition-delay:${0.05 + i * 0.1}s">
                ${item.link
                  ? html`<a class="stretched-link" href=${item.link} aria-label=${item.title ?? ""}></a>`
                  : nothing}
                ${item.icon
                  ? html`<span
                      class="icon-box"
                      style=${`--sc-icon-url:url('${item.icon}')`}
                      role="img"
                      aria-label=${item.title ?? ""}
                    ></span>`
                  : nothing}
                <span>${item.title}</span>
              </li>
            `
          )}
        </ul>
      </div>
    `;
  }

  private renderMedia(panel: PanelConfig) {
    const mainImage = this.resolveMainImage(panel);
    if (!mainImage) return nothing;
    const hoverEnabled = this.isHoverActive;
    const hoverImage = hoverEnabled ? this.resolveImage(panel.main_image_hover) : "";
    const hasPair = Boolean(hoverImage);

    return html`
      <div class="sc-media">
        <div class="media-card">
          <img
            class="base ${classMap({ "has-pair": hasPair })}"
            src=${mainImage}
            alt=${this.panelTitle(panel)}
            loading="lazy"
            decoding="async"
            @error=${this.onImageError}
          />
          ${hasPair
            ? html`<img
                class="hovered"
                src=${hoverImage}
                alt=${this.panelTitle(panel)}
                loading="lazy"
                decoding="async"
                @error=${this.onHoverImageError}
              />`
            : nothing}
        </div>
      </div>
    `;
  }

  private renderPanel(panel: PanelConfig, active: boolean) {
    const hoverEnabled = this.isHoverActive;
    const bgImage = this.resolveImage(panel.bg_image);
    const bgImageHover = hoverEnabled ? this.resolveImage(panel.bg_image_hover) : "";
    const bgColor = this.t(panel.bg_color as string | undefined) || "#1F2937";

    return html`
      <div
        class="sc-panel ${classMap({ "has-bg": Boolean(bgImage), "is-active": active })}"
        style="${this.panelStyle()} background-color: ${bgColor};"
      >
        ${bgImage
          ? html`<figure class="sc-bg">
              <img src=${bgImage} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
            </figure>`
          : nothing}
        ${bgImageHover
          ? html`<figure class="sc-bg-hover">
              <img src=${bgImageHover} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
            </figure>`
          : nothing}
        ${(bgImage || bgImageHover)
          ? html`<div class="sc-overlay"></div>`
          : nothing}

        <div class="sc-content">
          ${this.t(panel.subheading)
            ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
            : nothing}
          ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
          ${this.renderButton(panel, "sc-btn-mobile")}
        </div>

        ${this.renderMedia(panel)} ${this.renderHighlights(panel)}
        ${this.renderButton(panel, "sc-btn-desktop")}
      </div>
    `;
  }

  private get layoutStyle(): LayoutStyle {
    const raw = this.settings.layout_style;
    let val = "panels";
    if (typeof raw === "string") {
      val = raw.trim();
    } else if (Array.isArray(raw) && raw[0] && typeof raw[0] === "object") {
      val = String((raw[0] as { value?: unknown }).value || "panels").trim();
    } else if (raw && typeof raw === "object") {
      val = String((raw as { value?: unknown }).value || "panels").trim();
    }
    if (
      val === "all" ||
      val === "panels" ||
      val === "magazine" ||
      val === "accordion" ||
      val === "spotlight" ||
      val === "carousel3d"
    ) {
      return val;
    }
    return "panels";
  }

  private renderBgLayers(panel: PanelConfig) {
    const hoverEnabled = this.isHoverActive;
    const bgImage = this.resolveImage(panel.bg_image);
    const bgImageHover = hoverEnabled ? this.resolveImage(panel.bg_image_hover) : "";
    if (!bgImage && !bgImageHover) return nothing;
    return html`
      ${bgImage
        ? html`<figure class="sc-bg">
            <img src=${bgImage} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
          </figure>`
        : nothing}
      ${bgImageHover
        ? html`<figure class="sc-bg-hover">
            <img src=${bgImageHover} alt="" loading="lazy" decoding="async" @error=${this.onBgImageError} />
          </figure>`
        : nothing}
      <div class="sc-overlay"></div>
    `;
  }

  private renderAltMedia(panel: PanelConfig, extraClass: string) {
    const mainImage = this.resolveMainImage(panel);
    const hoverImage = this.isHoverActive ? this.resolveImage(panel.main_image_hover) : "";
    const hasPair = Boolean(hoverImage);
    return html`
      <div class="sc-alt-media sc-stage-floor ${extraClass}">
        <img
          class="base ${classMap({ "has-pair": hasPair })}"
          src=${mainImage}
          alt=${this.panelTitle(panel)}
          loading="lazy"
          decoding="async"
          @error=${this.onImageError}
        />
        ${hasPair
          ? html`<img
              class="hovered"
              src=${hoverImage}
              alt=${this.panelTitle(panel)}
              loading="lazy"
              decoding="async"
              @error=${this.onHoverImageError}
            />`
          : nothing}
      </div>
    `;
  }

  private renderIconHighlights(panel: PanelConfig) {
    const items = this.panelHighlights(panel);
    if (!items.length) return nothing;
    return html`
      <ul class="sc-alt-highlights">
        ${items.map(
          (item) => html`
            <li class="sc-alt-pill">
              ${item.link
                ? html`<a class="stretched-link" href=${item.link} aria-label=${item.title ?? ""}></a>`
                : nothing}
              ${item.icon
                ? html`<span
                    class="icon-box"
                    style=${`--sc-icon-url:url('${item.icon}')`}
                    role="img"
                    aria-label=${item.title ?? ""}
                  ></span>`
                : nothing}
              <span>${item.title}</span>
            </li>
          `
        )}
      </ul>
    `;
  }

  private renderAltButton(panel: PanelConfig) {
    const label = this.t(panel.button_text);
    if (!label) return nothing;
    const link = this.panelLink(panel) || "#";
    return html`<a class="sc-alt-btn" href=${link}>${label}</a>`;
  }

  private renderMagazine(panels: PanelConfig[]) {
    return html`
      <div class="sc-alt-container">
        <div class="sc-magazine" style=${this.panelStyle()}>
          ${repeat(
            panels,
            (panel, i) => `${this.panelTitle(panel)}-${i}`,
            (panel, i) => {
              const bgColor = this.t(panel.bg_color as string | undefined) || "#F5F5F5";
              return html`
                <div
                  class="sc-alt-card sc-mag-row ${classMap({ "is-staggered": i % 2 === 1 })}"
                  style="background-color: ${bgColor};"
                >
                  ${this.renderBgLayers(panel)}
                  <div class="sc-mag-head">
                    ${this.t(panel.subheading)
                      ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
                      : nothing}
                    ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
                  </div>
                  <div class="sc-mag-stage">
                    ${this.renderAltMedia(panel, "sc-mag-media")}
                  </div>
                  <div class="sc-mag-footer">
                    ${this.renderIconHighlights(panel)}
                    ${this.renderAltButton(panel)}
                  </div>
                </div>
              `;
            }
          )}
        </div>
      </div>
    `;
  }

  private renderAccordion(panels: PanelConfig[]) {
    const safeIdx = Math.min(this.activeTabIndex, panels.length - 1);
    return html`
      <div class="sc-alt-container">
        <div class="sc-accordion" style=${this.panelStyle()}>
          ${repeat(
            panels,
            (panel, i) => `${this.panelTitle(panel)}-${i}`,
            (panel, i) => {
              const bgColor = this.t(panel.bg_color as string | undefined) || "#F5F5F5";
              const isActive = i === safeIdx;
              const title = this.panelTitle(panel) || `لوحة ${i + 1}`;
              return html`
                <div
                  class="sc-alt-card sc-acc-item ${classMap({ "is-active": isActive })}"
                  style="background-color: ${bgColor};"
                  @mouseenter=${() => {
                    this.activeTabIndex = i;
                  }}
                  @click=${() => {
                    this.activeTabIndex = i;
                  }}
                >
                  ${this.renderBgLayers(panel)}
                  <div class="sc-acc-collapsed-label">
                    <span>${title}</span>
                  </div>
                  <div class="sc-acc-body">
                    <div class="sc-acc-info">
                      ${this.t(panel.subheading)
                        ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
                        : nothing}
                      ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
                      ${this.renderIconHighlights(panel)}
                      ${this.renderAltButton(panel)}
                    </div>
                    ${this.renderAltMedia(panel, "sc-acc-media")}
                  </div>
                </div>
              `;
            }
          )}
        </div>
      </div>
    `;
  }

  private renderSpotlight(panels: PanelConfig[]) {
    const safeIdx = Math.min(this.activeTabIndex, panels.length - 1);
    const activePanel = panels[safeIdx];
    const bgColor = this.t(activePanel.bg_color as string | undefined) || "#F5F5F5";

    return html`
      <div class="sc-alt-container" style=${this.panelStyle()}>
        <div class="sc-spotlight">
          <div class="sc-spot-list" role="tablist">
            ${repeat(
              panels,
              (panel, i) => `${this.panelTitle(panel)}-${i}`,
              (panel, i) => {
                const isActive = i === safeIdx;
                return html`
                  <button
                    type="button"
                    role="tab"
                    aria-selected=${isActive}
                    class="sc-spot-item ${classMap({ "is-active": isActive })}"
                    @click=${() => {
                      this.activeTabIndex = i;
                    }}
                  >
                    <span class="sc-spot-thumb">
                      <img
                        src=${this.resolveMainImage(panel)}
                        alt=${this.panelTitle(panel)}
                        loading="lazy"
                        @error=${this.onImageError}
                      />
                    </span>
                    <span class="sc-spot-meta">
                      ${this.t(panel.subheading)
                        ? html`<span class="sc-spot-sub">${this.t(panel.subheading)}</span>`
                        : nothing}
                      <span class="sc-spot-title">${this.panelTitle(panel) || `لوحة ${i + 1}`}</span>
                    </span>
                  </button>
                `;
              }
            )}
          </div>

          ${repeat(
            [activePanel],
            () => safeIdx,
            (panel) => html`
              <div class="sc-alt-card sc-spot-stage" style="background-color: ${bgColor};" role="tabpanel">
                ${this.renderBgLayers(panel)}
                <div class="sc-spot-info">
                  ${this.t(panel.subheading)
                    ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
                    : nothing}
                  ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
                  ${this.renderIconHighlights(panel)}
                  ${this.renderAltButton(panel)}
                </div>
                ${this.renderAltMedia(panel, "sc-spot-media")}
              </div>
            `
          )}
        </div>
      </div>
    `;
  }

  private renderCarousel3D(panels: PanelConfig[]) {
    const safeIdx = Math.min(this.activeTabIndex, panels.length - 1);
    const prevIdx = (safeIdx - 1 + panels.length) % panels.length;
    const nextIdx = (safeIdx + 1) % panels.length;
    const visibleIndices =
      panels.length >= 3 ? [prevIdx, safeIdx, nextIdx] : panels.length === 2 ? [safeIdx, nextIdx] : [safeIdx];

    return html`
      <div class="sc-alt-container sc-coverflow-wrap" style=${this.panelStyle()}>
        <div class="sc-coverflow-track">
          ${repeat(
            visibleIndices.map((idx, pos) => ({ idx, pos })),
            (entry) => `${entry.idx}-${entry.pos}-${safeIdx}`,
            (entry) => {
              const { idx, pos } = entry;
              const panel = panels[idx];
              const isCenter = idx === safeIdx && (panels.length !== 2 || pos === 0);
              const bgColor = this.t(panel.bg_color as string | undefined) || "#F5F5F5";

              if (!isCenter) {
                return html`
                  <div
                    class="sc-alt-card sc-cf-card is-side"
                    style="background-color: ${bgColor};"
                    @click=${() => {
                      this.activeTabIndex = idx;
                    }}
                  >
                    ${this.renderBgLayers(panel)}
                    <div class="sc-cf-side-head">
                      ${this.t(panel.subheading)
                        ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
                        : nothing}
                      ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
                    </div>
                    ${this.renderAltMedia(panel, "sc-cf-media")}
                  </div>
                `;
              }

              return html`
                <div class="sc-alt-card sc-cf-card is-center" style="background-color: ${bgColor};">
                  ${this.renderBgLayers(panel)}
                  <div class="sc-cf-info">
                    ${this.t(panel.subheading)
                      ? html`<div class="sc-subheading">${this.t(panel.subheading)}</div>`
                      : nothing}
                    ${this.panelTitle(panel) ? this.renderTitle(panel) : nothing}
                    ${this.renderIconHighlights(panel)}
                    ${this.renderAltButton(panel)}
                  </div>
                  ${this.renderAltMedia(panel, "sc-cf-media")}
                </div>
              `;
            }
          )}
        </div>

        ${panels.length > 1
          ? html`
              <div class="sc-cf-nav ${classMap({ "is-rtl": this.isRTL })}">
                <button
                  type="button"
                  class="sc-cf-arrow is-prev"
                  aria-label="Previous"
                  @click=${() => {
                    this.activeTabIndex = prevIdx;
                  }}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M8.34 5.18H2.06" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" />
                    <path d="M5.05 1.67L1.56 5.16l3.49 3.22" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>

                <div class="sc-cf-dots">
                  ${panels.map(
                    (_, i) => html`
                      <button
                        type="button"
                        class="sc-cf-dot ${classMap({ "is-active": i === safeIdx })}"
                        aria-label="الانتقال إلى اللوحة ${i + 1}"
                        @click=${() => {
                          this.activeTabIndex = i;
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
                    this.activeTabIndex = nextIdx;
                  }}
                >
                  <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                    <path d="M1.66 5.18h6.28" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" />
                    <path d="M4.95 1.67l3.49 3.49-3.49 3.22" stroke="currentColor" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" />
                  </svg>
                </button>
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private renderPanelsSlider(panels: PanelConfig[]) {
    const s = this.settings;
    const showArrows = toBoolean(s.show_arrows, true) && panels.length > this.perView;
    const showDots = toBoolean(s.show_dots, true) && panels.length > this.perView;
    const maxIndex = Math.max(0, panels.length - this.perView);

    return html`
      <div class="sc-slider" @wheel=${this.onTrackWheel}>
        <div
          class="sc-track"
          style=${this.trackStyle}
          @pointerdown=${this.onPointerDown}
          @pointermove=${this.onPointerMove}
          @pointerup=${this.onPointerUp}
          @pointercancel=${this.onPointerUp}
          @dragstart=${(e: DragEvent) => e.preventDefault()}
        >
          ${repeat(
            panels,
            (panel, i) => `${this.panelTitle(panel)}-${this.resolveImage(panel.main_image)}-${i}`,
            (panel, i) =>
              this.renderPanel(panel, i >= this.index && i < this.index + this.perView)
          )}
        </div>

        ${showArrows
          ? html`
              <div class="sc-controls ${classMap({ "is-rtl": this.isRTL })}">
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
                  ?disabled=${this.index >= maxIndex}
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
            `
          : nothing}

        ${showDots
          ? html`
              <div class="sc-dots">
                ${repeat(
                  Array.from({ length: maxIndex + 1 }, (_, i) => i),
                  (i: number) => i,
                  (i: number) => html`
                    <button
                      type="button"
                      class="sc-dot ${classMap({ "is-active": i === this.index })}"
                      aria-label="الانتقال إلى اللوحة ${i + 1}"
                      @click=${() => {
                        this.index = i;
                      }}
                    ></button>
                  `
                )}
              </div>
            `
          : nothing}
      </div>
    `;
  }

  private renderAllShowcase(panels: PanelConfig[]) {
    return html`
      <div class="sc-showcase-stack">
        <div class="sc-showcase-block">
          ${this.renderPanelsSlider(panels)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderMagazine(panels)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderAccordion(panels)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderSpotlight(panels)}
        </div>
        <div class="sc-showcase-block">
          ${this.renderCarousel3D(panels)}
        </div>
      </div>
    `;
  }

  render() {
    const panels = this.panels;
    if (!panels.length) return nothing;

    const variant = this.layoutStyle;
    let body;
    switch (variant) {
      case "all":
        body = this.renderAllShowcase(panels);
        break;
      case "magazine":
        body = this.renderMagazine(panels);
        break;
      case "accordion":
        body = this.renderAccordion(panels);
        break;
      case "spotlight":
        body = this.renderSpotlight(panels);
        break;
      case "carousel3d":
        body = this.renderCarousel3D(panels);
        break;
      default:
        body = this.renderPanelsSlider(panels);
        break;
    }

    return html`
      <div
        class="sc-section ${classMap({ "sc-no-hover": !this.isHoverActive })}"
        style=${this.sectionStyle()}
      >
        ${body}
      </div>
    `;
  }
}