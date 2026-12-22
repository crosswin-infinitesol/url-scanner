const STORAGE_URL_KEY = "ipo_gmp_api_url";
const STORAGE_THEME_KEY = "ipo_gmp_theme";
const STORAGE_VIEW_KEY = "ipo_gmp_view";
const STORAGE_ITEMS_KEY = "ipo_gmp_items_cache";

const domParser = new DOMParser();

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
}

function decodeText(htmlOrText) {
  if (htmlOrText == null) return "";
  const doc = domParser.parseFromString(String(htmlOrText), "text/html");
  return (doc.body.textContent || "").trim();
}

function parseNumber(value) {
  if (value == null) return null;
  const cleaned = String(value).replace(/,/g, "").trim();
  if (!cleaned || cleaned === "-" || cleaned === "--" || cleaned === "TBA") return null;
  const rangeMatch = cleaned.match(/(\d+(?:\.\d+)?)\s*[-–]\s*(\d+(?:\.\d+)?)/);
  if (rangeMatch) return parseFloat(rangeMatch[2]);
  const numMatch = cleaned.match(/-?\d+(?:\.\d+)?/);
  return numMatch ? parseFloat(numMatch[0]) : null;
}

function formatINR(num, decimals = 0) {
  if (num == null || Number.isNaN(num)) return "—";
  const isWhole = Math.abs(num - Math.round(num)) < 0.005;
  const fractionDigits = decimals > 0 && !isWhole ? decimals : 0;
  return (
    "₹" +
    num.toLocaleString("en-IN", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
    })
  );
}

function formatGmpAmount(num) {
  if (num == null || Number.isNaN(num)) return "—";
  const rounded = Math.round(num * 100) / 100;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 0.05;
  if (isWhole) return formatINR(Math.round(rounded), 0);
  return formatINR(rounded, 2);
}

function getGmpTone(gmpPct, estGmpRs) {
  if (gmpPct == null && estGmpRs == null) return "flat";
  const pct = gmpPct ?? 0;
  const rs = estGmpRs ?? 0;
  if (pct < 0 || rs < 0) return "neg";
  if (pct >= 20) return "hot";
  if (pct > 0 || rs > 0) return "pos";
  return "flat";
}

function buildBadges(item) {
  const wrap = createEl("div", "badge-row");

  const catBadge = createEl(
    "span",
    `badge ${item.category === "SME" ? "badge-sme" : "badge-mainline"}`,
    item.category === "SME" ? item.exchangeLabel : "Mainline"
  );
  wrap.appendChild(catBadge);

  const stBadge = createEl("span", `badge ${item.statusInfo.cls}`, item.statusInfo.label);
  wrap.appendChild(stBadge);

  if (item.allotmentUrl) {
    const allotLink = createEl("a", "badge badge-allotted", "Allotted ↗");
    allotLink.href = item.allotmentUrl;
    allotLink.target = "_blank";
    allotLink.rel = "noopener noreferrer";
    allotLink.addEventListener("click", (e) => e.stopPropagation());
    wrap.appendChild(allotLink);
  }

  return wrap;
}

function deriveAllotmentBaseUrl(parentUrl) {
  try {
    const cloudIdx = parentUrl.indexOf("/cloud/");
    if (cloudIdx > 0) {
      return parentUrl.slice(0, cloudIdx);
    }
    return new URL(parentUrl).origin;
  } catch (_) {
    return "";
  }
}

function applyTheme(theme, themeIconEl) {
  document.documentElement.setAttribute("data-theme", theme);
  if (themeIconEl) {
    themeIconEl.textContent = theme === "dark" ? "☀️" : "🌙";
  }
  localStorage.setItem(STORAGE_THEME_KEY, theme);
}

function initThemeToggle(themeToggleBtn, themeIconEl) {
  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || "light";
  applyTheme(savedTheme, themeIconEl);
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(current === "dark" ? "light" : "dark", themeIconEl);
    });
  }
}
