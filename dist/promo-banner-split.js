import { LitElement as _, css as T, nothing as o, html as a } from "lit";
import { property as M, state as l } from "lit/decorators.js";
import { classMap as u } from "lit/directives/class-map.js";
import { p as j, a as m, b as F, r as v, D as I, t as x, i as D, h as L } from "./twilight-helpers-C39DaUpP.js";
var B = Object.defineProperty, c = (h, e, t, s) => {
  for (var r = void 0, i = h.length - 1, p; i >= 0; i--)
    (p = h[i]) && (r = p(e, t, r) || r);
  return r && B(e, t, r), r;
};
const f = class f extends _ {
  constructor() {
    super(...arguments), this.days = 0, this.hours = 0, this.minutes = 0, this.seconds = 0, this.copied = !1, this.timerId = null, this.onSettingsChanged = () => {
      this.updateCountdown(), this.requestUpdate();
    };
  }
  connectedCallback() {
    super.connectedCallback(), document.addEventListener("formbuilder-settings-changed", this.onSettingsChanged), this.startTimer();
  }
  disconnectedCallback() {
    document.removeEventListener("formbuilder-settings-changed", this.onSettingsChanged), this.stopTimer(), super.disconnectedCallback();
  }
  updated() {
    this.updateCountdown();
  }
  get settings() {
    return j(this.config, "promo-banner-split");
  }
  startTimer() {
    this.stopTimer(), this.updateCountdown(), this.timerId = window.setInterval(() => this.updateCountdown(), 1e3);
  }
  stopTimer() {
    this.timerId !== null && (clearInterval(this.timerId), this.timerId = null);
  }
  updateCountdown() {
    const e = (this.settings.countdown_date || "").trim(), t = Date.now() + 3 * 24 * 60 * 60 * 1e3, s = e ? Date.parse(e.replace(" ", "T")) : t, r = Number.isFinite(s) ? s : t, i = Math.max(0, r - Date.now());
    this.days = Math.floor(i / (1e3 * 60 * 60 * 24)), this.hours = Math.floor(i / (1e3 * 60 * 60) % 24), this.minutes = Math.floor(i / (1e3 * 60) % 60), this.seconds = Math.floor(i / 1e3 % 60);
  }
  copyCoupon(e) {
    var t;
    (t = navigator.clipboard) == null || t.writeText(e).catch(() => {
    }), this.copied = !0, setTimeout(() => {
      this.copied = !1;
    }, 2e3);
  }
  render() {
    const e = this.settings, t = m(e.title), s = m(e.description), r = m(e.badge), i = (e.coupon_code || "").trim(), p = m(e.button_text), y = F(e.button_url) || "/offers", w = v(e.image) || I, k = x(e.reverse_layout, !1), $ = x(e.enable_countdown, !0), g = D();
    if (!t && !s && !v(e.image)) return o;
    const b = (z) => String(z).padStart(2, "0"), d = g ? { d: "يوم", h: "ساعة", m: "دقيقة", s: "ثانية", copied: "تم نسخ الكود", copy: "كود الخصم" } : { d: "Days", h: "Hours", m: "Min", s: "Sec", copied: "Code Copied", copy: "Code" }, C = [
      `--pb-section-bg: ${e.section_bg || "#ffffff"}`,
      `--pb-card-bg: ${e.card_bg || "#F5F5F5"}`,
      `--pb-text: ${e.text_color || "#111827"}`,
      `--pb-accent: ${e.accent_color || "#C9A227"}`,
      `--pb-btn-bg: ${e.button_bg || "#111827"}`,
      `--pb-btn-text: ${e.button_text_color || "#ffffff"}`,
      `--pb-radius: ${Number(e.card_radius ?? 28)}px`,
      `padding-block-start: ${Number(e.padding_top ?? 40)}px`,
      `padding-block-end: ${Number(e.padding_bottom ?? 40)}px`
    ].join(";");
    return a`
      <section class="pb-section" dir=${g ? "rtl" : "ltr"} style=${C}>
        <div class="pb-container">
          <div class="pb-card ${u({ "is-reversed": k })}">
            <div class="pb-content">
              ${r ? a`<span class="pb-badge pb-anim" style="--pb-delay:0ms;">
                    <span class="pb-badge-dot"></span>
                    <span>${r}</span>
                  </span>` : o}
              ${t ? a`<h2 class="pb-title pb-anim" style="--pb-delay:80ms;">${t}</h2>` : o}
              ${s ? a`<p class="pb-desc pb-anim" style="--pb-delay:150ms;">${s}</p>` : o}

              ${$ ? a`
                    <div class="pb-timer pb-anim" style="--pb-delay:220ms;" aria-label="Countdown timer">
                      <div class="pb-time-box">
                        <span class="pb-time-val">${b(this.days)}</span>
                        <span class="pb-time-lbl">${d.d}</span>
                      </div>
                      <div class="pb-time-box">
                        <span class="pb-time-val">${b(this.hours)}</span>
                        <span class="pb-time-lbl">${d.h}</span>
                      </div>
                      <div class="pb-time-box">
                        <span class="pb-time-val">${b(this.minutes)}</span>
                        <span class="pb-time-lbl">${d.m}</span>
                      </div>
                      <div class="pb-time-box">
                        <span class="pb-time-val">${b(this.seconds)}</span>
                        <span class="pb-time-lbl">${d.s}</span>
                      </div>
                    </div>
                  ` : o}

              ${p || i ? a`
                    <div class="pb-actions pb-anim" style="--pb-delay:290ms;">
                      ${p ? a`<a class="pb-btn" href=${y}>
                            <span>${p}</span>
                            <span class="pb-btn-icon" aria-hidden="true">
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                  d=${g ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                                />
                              </svg>
                            </span>
                          </a>` : o}
                      ${i ? a`
                            <button
                              type="button"
                              class="pb-coupon ${u({ "is-copied": this.copied })}"
                              @click=${() => this.copyCoupon(i)}
                            >
                              ${this.copied ? a`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                                      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>${d.copied}</span>` : a`<span>${d.copy}</span>
                                    <span class="pb-coupon-code">${i}</span>
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                                      <rect x="9" y="9" width="13" height="13" rx="2" />
                                      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                                    </svg>`}
                            </button>
                          ` : o}
                    </div>
                  ` : o}
            </div>

            <div class="pb-media">
              <img
                src=${w}
                alt=${t}
                loading="lazy"
                decoding="async"
                @error=${L}
              />
            </div>
          </div>
        </div>
      </section>
    `;
  }
};
f.styles = T`
    :host {
      display: block;
      font-family: inherit;
    }

    *,
    *::before,
    *::after {
      box-sizing: border-box;
    }

    @keyframes pbFadeUp {
      0% {
        opacity: 0;
        transform: translateY(16px);
      }
      100% {
        opacity: 1;
        transform: translateY(0);
      }
    }

    @keyframes pbPulse {
      0%,
      100% {
        transform: scale(1);
        opacity: 1;
      }
      50% {
        transform: scale(1.55);
        opacity: 0.4;
      }
    }

    @keyframes pbFloat {
      0%,
      100% {
        transform: translateY(0);
      }
      50% {
        transform: translateY(-7px);
      }
    }

    @keyframes pbRingBreath {
      0%,
      100% {
        transform: translate(-50%, -50%) scale(1);
        opacity: 0.55;
      }
      50% {
        transform: translate(-50%, -50%) scale(1.06);
        opacity: 0.85;
      }
    }

    .pb-section {
      background: var(--pb-section-bg, #ffffff);
      padding-inline: 0.85rem;
    }

    @media (min-width: 768px) {
      .pb-section {
        padding-inline: 1.25rem;
      }
    }

    .pb-container {
      max-width: 1360px;
      margin: 0 auto;
    }

    .pb-card {
      position: relative;
      display: grid;
      grid-template-columns: 1fr;
      background: var(--pb-card-bg, #f5f5f5);
      color: var(--pb-text, #111827);
      border-radius: clamp(20px, 3vw, var(--pb-radius, 28px));
      overflow: hidden;
      border: 1px solid rgba(0, 0, 0, 0.06);
      isolation: isolate;
      transition: border-color 0.45s ease;
    }

    .pb-card:hover {
      border-color: rgba(0, 0, 0, 0.14);
    }

    @media (min-width: 900px) {
      .pb-card {
        grid-template-columns: 1.08fr 0.92fr;
        min-height: 490px;
      }

      .pb-card.is-reversed .pb-media {
        order: -1;
      }
    }

    .pb-content {
      position: relative;
      z-index: 2;
      padding: clamp(1.5rem, 4.5vw, 4rem);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: flex-start;
      gap: 1.15rem;
    }

    .pb-anim {
      animation: pbFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
      animation-delay: var(--pb-delay, 0ms);
    }

    .pb-badge {
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      padding: 0.36rem 1rem;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(0, 0, 0, 0.08);
      color: #111827;
      font-size: 0.78rem;
      font-weight: 700;
    }

    .pb-badge-dot {
      width: 8px;
      height: 8px;
      border-radius: 9999px;
      background: var(--pb-accent, #c9a227);
      animation: pbPulse 2s ease-in-out infinite;
    }

    .pb-title {
      margin: 0;
      font-size: clamp(1.55rem, 3.1vw, 2.75rem);
      font-weight: 800;
      line-height: 1.18;
      letter-spacing: -0.01em;
    }

    .pb-desc {
      margin: 0;
      font-size: clamp(0.92rem, 1.3vw, 1.02rem);
      line-height: 1.72;
      opacity: 0.76;
      max-width: 50ch;
    }

    .pb-timer {
      display: grid;
      grid-template-columns: repeat(4, minmax(58px, 76px));
      gap: 0.55rem;
      width: 100%;
      max-width: 340px;
      margin-top: 0.15rem;
    }

    .pb-time-box {
      padding: 0.68rem 0.5rem;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid rgba(0, 0, 0, 0.08);
      color: #111827;
      text-align: center;
      transition: transform 0.45s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.4s ease;
    }

    .pb-time-box:hover {
      transform: translateY(-3px);
      border-color: var(--pb-accent, #c9a227);
    }

    .pb-time-val {
      display: block;
      font-size: clamp(1.2rem, 2vw, 1.45rem);
      font-weight: 800;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }

    .pb-time-lbl {
      display: block;
      margin-top: 0.22rem;
      font-size: 0.7rem;
      opacity: 0.66;
      font-weight: 600;
    }

    .pb-actions {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.85rem;
      margin-top: 0.35rem;
      width: 100%;
    }

    /* Refined Primary CTA Button with animated shine + circular arrow pill */
    .pb-btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.85rem;
      padding: 0.48rem 0.52rem 0.48rem 1.35rem;
      border-radius: 9999px;
      background: var(--pb-btn-bg, #111827);
      color: var(--pb-btn-text, #ffffff);
      text-decoration: none;
      font-size: 0.92rem;
      font-weight: 700;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    [dir="rtl"] .pb-btn {
      padding: 0.48rem 1.35rem 0.48rem 0.52rem;
    }

    .pb-btn::before {
      content: "";
      position: absolute;
      inset: 0;
      background: linear-gradient(110deg, transparent 25%, rgba(255, 255, 255, 0.18) 50%, transparent 75%);
      transform: translateX(-100%);
      transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pb-btn:hover::before {
      transform: translateX(100%);
    }

    .pb-btn:hover {
      transform: translateY(-2px);
    }

    .pb-btn-icon {
      width: 34px;
      height: 34px;
      border-radius: 9999px;
      background: rgba(255, 255, 255, 0.16);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.4s ease;
    }

    .pb-btn:hover .pb-btn-icon {
      background: var(--pb-accent, #c9a227);
      color: #111827;
    }

    .pb-btn-icon svg {
      width: 15px;
      height: 15px;
      transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
    }

    [dir="rtl"] .pb-btn:hover .pb-btn-icon svg {
      transform: translateX(-2px);
    }

    [dir="ltr"] .pb-btn:hover .pb-btn-icon svg {
      transform: translateX(2px);
    }

    /* Ticket-style Coupon Button */
    .pb-coupon {
      appearance: none;
      border: 1px dashed rgba(0, 0, 0, 0.25);
      background: rgba(255, 255, 255, 0.85);
      color: #111827;
      padding: 0.5rem 0.95rem;
      border-radius: 9999px;
      font-family: inherit;
      font-size: 0.86rem;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 0.55rem;
      transition: border-color 0.4s ease, background-color 0.4s ease, transform 0.45s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pb-coupon:hover {
      border-color: var(--pb-accent, #c9a227);
      background: #ffffff;
      transform: translateY(-2px);
    }

    .pb-coupon-code {
      padding: 0.2rem 0.6rem;
      border-radius: 9999px;
      background: rgba(0, 0, 0, 0.06);
      font-size: 0.82rem;
      letter-spacing: 0.04em;
    }

    .pb-coupon svg {
      width: 15px;
      height: 15px;
      opacity: 0.72;
    }

    .pb-coupon.is-copied {
      border-style: solid;
      border-color: #059669;
      color: #059669;
      background: #ecfdf5;
    }

    .pb-media {
      position: relative;
      min-height: 320px;
      padding: 2rem 1.5rem 0;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
      justify-content: center;
    }

    .pb-media::before {
      content: "";
      position: absolute;
      top: 52%;
      left: 50%;
      width: 74%;
      aspect-ratio: 1;
      border-radius: 9999px;
      background: radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(255, 255, 255, 0) 70%);
      border: 1px solid rgba(255, 255, 255, 0.6);
      animation: pbRingBreath 5.5s ease-in-out infinite;
      pointer-events: none;
      z-index: 0;
    }

    .pb-media img {
      position: relative;
      z-index: 1;
      width: 100%;
      max-height: 430px;
      height: 100%;
      object-fit: contain;
      object-position: bottom center;
      display: block;
      animation: pbFloat 6s ease-in-out infinite;
      transition: transform 0.7s cubic-bezier(0.22, 1, 0.36, 1);
    }

    .pb-card:hover .pb-media img {
      transform: scale(1.045);
    }
  `;
let n = f;
c([
  M({ type: Object })
], n.prototype, "config");
c([
  l()
], n.prototype, "days");
c([
  l()
], n.prototype, "hours");
c([
  l()
], n.prototype, "minutes");
c([
  l()
], n.prototype, "seconds");
c([
  l()
], n.prototype, "copied");
typeof n < "u" && n.registerSallaComponent("salla-promo-banner-split");
export {
  n as default
};
