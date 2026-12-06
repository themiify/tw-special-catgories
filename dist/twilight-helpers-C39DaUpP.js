const c = "https://cdn.salla.network/images/themes/default/placeholder.jpg", f = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400' fill='%23f3f4f6'%3E%3Crect width='400' height='400' fill='%23f3f4f6'/%3E%3Cpath d='M160 165a36 36 0 1 0 72 0 36 36 0 1 0-72 0zm-50 155h180l-52-68-33 41-24-29-71 56z' fill='%239ca3af'/%3E%3C/svg%3E";
function a(r, t = !1) {
  if (r == null || r === "") return t;
  if (typeof r == "boolean") return r;
  if (typeof r == "number") return r !== 0;
  if (typeof r == "string") {
    const e = r.trim().toLowerCase();
    if (e === "true" || e === "1" || e === "yes" || e === "on") return !0;
    if (e === "false" || e === "0" || e === "no" || e === "off") return !1;
  }
  return t;
}
function l(r, t) {
  var e;
  if (!r) {
    if (t)
      try {
        const n = (e = window == null ? void 0 : window.customComponentsRaw) == null ? void 0 : e[t];
        if (n != null && n.fields && Array.isArray(n.fields))
          return Object.fromEntries(n.fields.map((s) => [s.id, s.value]));
      } catch {
      }
    return {};
  }
  if (typeof r == "string")
    try {
      return JSON.parse(r);
    } catch {
      return {};
    }
  return r;
}
function g(r) {
  if (!r) return "";
  if (typeof r == "string") return r;
  const t = (document.documentElement.lang || "ar").slice(0, 2);
  return r[t] || Object.values(r).find(Boolean) || "";
}
function u(r) {
  if (!r) return "";
  if (typeof r == "string") {
    const t = r.trim();
    return t === "#" ? "" : t;
  }
  if (Array.isArray(r)) {
    for (const t of r) {
      const e = u(t);
      if (e) return e;
    }
    return "";
  }
  if (typeof r == "object") {
    const t = r;
    if (t.url && typeof t.url == "string") return t.url.trim();
    if (t.link && typeof t.link == "string") return t.link.trim();
    if (t.value !== void 0 && t.value !== null) {
      const e = String(t.value).trim(), n = String(t.key || "").trim();
      if (e.startsWith("http://") || e.startsWith("https://") || e.startsWith("/"))
        return e;
      switch (n) {
        case "products":
          return `/products/${e}`;
        case "categories":
          return `/categories/${e}`;
        case "brands":
          return `/brands/${e}`;
        case "pages":
          return `/pages/${e}`;
        case "blog_articles":
          return `/blog/${e}`;
        case "blog_categories":
          return `/blog/categories/${e}`;
        case "offers_link":
          return "/offers";
        case "brands_link":
          return "/brands";
        case "blog_link":
          return "/blog";
        case "custom":
        default:
          return e;
      }
    }
  }
  return "";
}
function o(r) {
  if (!r) return "";
  if (typeof r == "string") return r.trim();
  if (Array.isArray(r)) {
    for (const t of r) {
      const e = o(t);
      if (e) return e;
    }
    return "";
  }
  if (typeof r == "object") {
    const t = r;
    for (const s of ["url", "src", "secure_url", "cdn_url", "image", "link", "value", "path"]) {
      const i = o(t[s]);
      if (i) return i;
    }
    const e = (document.documentElement.lang || "ar").slice(0, 2), n = o(t[e]);
    if (n) return n;
    for (const s of Object.values(t)) {
      const i = o(s);
      if (i) return i;
    }
  }
  return "";
}
function m(r) {
  const t = r.currentTarget;
  t && (t.src !== c && !t.src.startsWith("data:image/svg") ? t.src = c : t.src !== f && (t.src = f));
}
function d() {
  return (document.documentElement.dir || "").toLowerCase() === "rtl" || (document.documentElement.lang || "ar").startsWith("ar");
}
export {
  c as D,
  g as a,
  u as b,
  m as h,
  d as i,
  l as p,
  o as r,
  a as t
};
