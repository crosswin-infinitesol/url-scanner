const STORAGE_URL_KEY = "ipo_gmp_api_url";
const STORAGE_THEME_KEY = "ipo_gmp_theme";
const STORAGE_VIEW_KEY = "ipo_gmp_view";

const state = {
  items: [],
  hasLoadedOnce: false,
  category: "ALL",
  status: "ALL",
  search: "",
  sort: "default",
  view: localStorage.getItem(STORAGE_VIEW_KEY) || (window.innerWidth < 820 ? "cards" : "table"),
  loading: false,
};

const els = {
  brandMark: document.getElementById("brandMark"),
  brandTitle: document.getElementById("brandTitle"),
  brandSubtitle: document.getElementById("brandSubtitle"),
  urlLabelText: document.getElementById("urlLabelText"),
  urlHintText: document.getElementById("urlHintText"),
  apiForm: document.getElementById("apiForm"),
  apiUrlInput: document.getElementById("apiUrlInput"),
  fetchBtn: document.getElementById("fetchBtn"),
  clearUrlBtn: document.getElementById("clearUrlBtn"),
  apiTimestamp: document.getElementById("apiTimestamp"),
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  statusBanner: document.getElementById("statusBanner"),
  statsGrid: document.getElementById("statsGrid"),
  statTotalLabel: document.getElementById("statTotalLabel"),
  statOpenLabel: document.getElementById("statOpenLabel"),
  statTopLabel: document.getElementById("statTopLabel"),
  statPositiveLabel: document.getElementById("statPositiveLabel"),
  controlsBar: document.getElementById("controlsBar"),
  categoryFilter: document.getElementById("categoryFilter"),
  statusFilter: document.getElementById("statusFilter"),
  tableWrapper: document.getElementById("tableWrapper"),
  ipoTableHead: document.getElementById("ipoTableHead"),
  ipoTableBody: document.getElementById("ipoTableBody"),
  cardsGrid: document.getElementById("cardsGrid"),
  emptyState: document.getElementById("emptyState"),
  emptyTitle: document.getElementById("emptyTitle"),
  emptySub: document.getElementById("emptySub"),
  footerText: document.getElementById("footerText"),
  searchInput: document.getElementById("searchInput"),
  sortSelect: document.getElementById("sortSelect"),
  viewTableBtn: document.getElementById("viewTableBtn"),
  viewCardsBtn: document.getElementById("viewCardsBtn"),
  statTotal: document.getElementById("statTotal"),
  statSplit: document.getElementById("statSplit"),
  statOpen: document.getElementById("statOpen"),
  statUpcoming: document.getElementById("statUpcoming"),
  statTopGmp: document.getElementById("statTopGmp"),
  statTopName: document.getElementById("statTopName"),
  statPositive: document.getElementById("statPositive"),
  statAvgGmp: document.getElementById("statAvgGmp"),
  cntCatAll: null,
  cntCatIpo: null,
  cntCatSme: null,
  detailModal: document.getElementById("detailModal"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  modalBadges: document.getElementById("modalBadges"),
  modalCompanyName: document.getElementById("modalCompanyName"),
  modalBody: document.getElementById("modalBody"),
  modalAllotmentLink: document.getElementById("modalAllotmentLink"),
  modalDoneBtn: document.getElementById("modalDoneBtn"),
};

const SCANNER_ICON_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;

function buildTrackerControls() {
  els.categoryFilter.textContent = "";
  const categories = [
    ["ALL", "All", "cntCatAll"],
    ["IPO", "Mainline", "cntCatIpo"],
    ["SME", "SME", "cntCatSme"],
  ];
  for (const [val, label, countId] of categories) {
    const btn = createEl("button", `seg-btn${state.category === val ? " active" : ""}`, `${label} `);
    btn.type = "button";
    btn.dataset.category = val;
    const span = createEl("span", "count", "0");
    span.id = countId;
    btn.appendChild(span);
    els.categoryFilter.appendChild(btn);
  }
  els.cntCatAll = document.getElementById("cntCatAll");
  els.cntCatIpo = document.getElementById("cntCatIpo");
  els.cntCatSme = document.getElementById("cntCatSme");

  els.statusFilter.textContent = "";
  const statuses = [
    ["ALL", "All Status"],
    ["ACTIVE", "Open"],
    ["U", "Upcoming"],
    ["C", "Closed"],
    ["LISTED", "Listed"],
  ];
  for (const [val, label] of statuses) {
    const btn = createEl("button", `seg-btn${state.status === val ? " active" : ""}`, label);
    btn.type = "button";
    btn.dataset.status = val;
    els.statusFilter.appendChild(btn);
  }

  els.sortSelect.textContent = "";
  const sortOptions = [
    ["default", "Sort: Default Order"],
    ["gmp_pct_desc", "Sort: Highest GMP %"],
    ["gmp_rs_desc", "Sort: Highest Est. GMP (₹)"],
    ["max_gmp_desc", "Sort: Highest Peak GMP (₹)"],
    ["sub_desc", "Sort: Highest Subscription"],
    ["open_desc", "Sort: Latest Open Date"],
  ];
  for (const [val, label] of sortOptions) {
    const opt = createEl("option", "", label);
    opt.value = val;
    els.sortSelect.appendChild(opt);
  }
  els.sortSelect.value = state.sort;

  els.ipoTableHead.textContent = "";
  const tr = document.createElement("tr");
  const headers = [
    ["Company", ""],
    ["Issue Price", "num"],
    ["Est. GMP", "num gmp-col-head"],
    ["Est. Listing", "num"],
    ["Profit / Lot", "num"],
    ["Peak GMP", "num"],
    ["Sub", "num"],
    ["Size & Lot", "num"],
    ["Dates (Open – List)", ""],
    ["Rating", ""],
    ["", ""],
  ];
  for (const [label, cls] of headers) {
    tr.appendChild(createEl("th", cls, label));
  }
  els.ipoTableHead.appendChild(tr);
}

function setModeUI(isLoaded) {
  els.statsGrid.hidden = !isLoaded;
  els.controlsBar.hidden = !isLoaded;

  if (isLoaded) {
    document.title = "IPO & GMP Tracker — Mainline & SME";
    els.brandMark.textContent = "₹";
    els.brandTitle.textContent = "IPO & GMP Tracker";
    els.brandSubtitle.textContent = "Live Mainline & SME Grey Market Premium Viewer";
    els.urlLabelText.textContent = "API Endpoint URL";
    els.urlHintText.textContent = "Enter your IPO API URL to fetch live Mainline & SME GMP data";
    els.fetchBtn.querySelector(".btn-text").textContent = state.loading ? "Fetching..." : "Fetch IPOs";
    els.statTotalLabel.textContent = "Total IPOs";
    els.statOpenLabel.textContent = "Open / Closing Today";
    els.statTopLabel.textContent = "Top Est. GMP";
    els.statPositiveLabel.textContent = "Positive GMP Count";
    els.searchInput.placeholder = "Search company name...";
    els.searchInput.setAttribute("aria-label", "Search company name");
    els.modalAllotmentLink.textContent = "Check Allotment ↗";
    els.footerText.textContent =
      "Data fetched directly in-browser from the URL you provide. Est. GMP (₹) is derived from Issue Price × GMP %; Peak GMP reflects the API's recorded high. For informational tracking only — verify details before investing.";
    if (!els.categoryFilter.children.length) {
      buildTrackerControls();
    }
  } else {
    document.title = "URL Scanner";
    els.brandMark.innerHTML = SCANNER_ICON_SVG;
    els.brandTitle.textContent = "URL Scanner";
    els.brandSubtitle.textContent = "Inspect and preview live endpoint responses";
    els.urlLabelText.textContent = "Target URL";
    els.urlHintText.textContent = "Enter a valid URL to scan and inspect its live response";
    els.fetchBtn.querySelector(".btn-text").textContent = state.loading ? "Scanning..." : "Scan URL";
    els.searchInput.placeholder = "Search...";
    els.searchInput.setAttribute("aria-label", "Search");
    els.modalAllotmentLink.textContent = "Open Link ↗";
    els.footerText.textContent =
      "Enter a valid URL above to scan and inspect responses directly in your browser.";
    els.categoryFilter.textContent = "";
    els.statusFilter.textContent = "";
    els.sortSelect.textContent = "";
    els.ipoTableHead.textContent = "";
    els.ipoTableBody.textContent = "";
    els.cardsGrid.textContent = "";
    els.cntCatAll = null;
    els.cntCatIpo = null;
    els.cntCatSme = null;
  }
}

const domParser = new DOMParser();

function decodeText(htmlOrText) {
  if (htmlOrText == null) return "";
  const doc = domParser.parseFromString(String(htmlOrText), "text/html");
  return (doc.body.textContent || "").trim();
}

function parseNumber(value) {
  if (value == null) return null;
  const cleaned = String(value).replace(/,/g, "").trim();
  if (!cleaned || cleaned === "-" || cleaned === "--" || cleaned === "TBA") return null;
  // Handle price bands like "100-105" by taking upper band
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

function parseNameHtml(nameHtml, fallbackName) {
  const doc = domParser.parseFromString(nameHtml || "", "text/html");
  const links = Array.from(doc.querySelectorAll("a"));
  const primaryLink = links[0];
  const companyName = fallbackName || (primaryLink ? primaryLink.textContent.trim() : decodeText(nameHtml));

  let exchangeLabel = "";
  let listingBadge = "";
  let allotmentUrl = "";

  const badges = Array.from(doc.querySelectorAll("span"));
  for (const span of badges) {
    const txt = span.textContent.trim();
    if (!txt) continue;
    if (/SME|IPO/i.test(txt) && txt.length <= 12) {
      exchangeLabel = txt;
    } else if (/^L@/i.test(txt)) {
      listingBadge = txt;
    }
  }

  for (const a of links) {
    const title = (a.getAttribute("title") || "").toLowerCase();
    const txt = a.textContent.trim().toLowerCase();
    if (title.includes("allotment") || txt.includes("allotted")) {
      const href = a.getAttribute("href") || "";
      if (href.startsWith("http")) allotmentUrl = href;
    }
  }

  return { companyName, exchangeLabel, listingBadge, allotmentUrl };
}

function mapStatusInfo(statusCode, listingBadge) {
  switch (statusCode) {
    case "O":
      return { code: "O", label: "Open", cls: "badge-open", group: "ACTIVE" };
    case "CT":
      return { code: "CT", label: "Closes Today", cls: "badge-ct", group: "ACTIVE" };
    case "U":
      return { code: "U", label: "Upcoming", cls: "badge-upcoming", group: "U" };
    case "C":
      return { code: "C", label: "Closed", cls: "badge-closed", group: "C" };
    case "LP":
      return {
        code: "LP",
        label: listingBadge || "Listed (+)",
        cls: "badge-listed-pos",
        group: "LISTED",
      };
    case "LN":
      return {
        code: "LN",
        label: listingBadge || "Listed (-)",
        cls: "badge-listed-neg",
        group: "LISTED",
      };
    default:
      return { code: statusCode || "—", label: statusCode || "Unknown", cls: "badge-closed", group: "C" };
  }
}

function normalizeRow(row, index) {
  const category = (row["~IPO_Category"] || row["~ipo_category1"] || "IPO").toUpperCase();
  const parsedName = parseNameHtml(row.Name, row["~ipo_name"]);
  const statusCode = row["~ipo_status1"] || "";
  const statusInfo = mapStatusInfo(statusCode, parsedName.listingBadge);

  const price = parseNumber(row["Price (₹)"]);
  const lot = parseNumber(row.Lot);
  const gmpPct = parseNumber(row["~gmp_percent_calc"]);
  const maxGmp = parseNumber(row["~max_gmp1"]);
  const subNum = parseNumber(row.Sub);
  const pe = decodeText(row["~P/E"]);

  // Current estimated GMP (₹) derived from Price × GMP %
  const estGmpRs = price != null && gmpPct != null ? (price * gmpPct) / 100 : null;
  const estListingPrice = price != null && estGmpRs != null ? price + estGmpRs : null;
  const minInvestment = price != null && lot != null ? price * lot : null;
  const estProfitLot = estGmpRs != null && lot != null ? estGmpRs * lot : null;

  const ratingRaw = decodeText(row["&#128293;Rating"] || row.Rating || "");
  const fireCount = (ratingRaw.match(/🔥/g) || []).length;

  const anchorRaw = decodeText(row.Anchor || "");
  const anchorYes = anchorRaw.includes("✅");

  return {
    id: row["~id"] || index,
    order: Number(row["~Display_Order"] ?? row["~orderby1"] ?? 0),
    name: parsedName.companyName,
    category, // "IPO" (Mainline) or "SME"
    exchangeLabel: parsedName.exchangeLabel || (category === "SME" ? "SME" : "Mainline"),
    statusInfo,
    price,
    lot,
    minInvestment,
    estGmpRs,
    gmpPct,
    maxGmp,
    estListingPrice,
    estProfitLot,
    subText: decodeText(row.Sub) || "—",
    subNum: subNum ?? -1,
    ipoSize: decodeText(row["IPO Size"]) || "—",
    pe: pe && pe !== "--" ? pe : "—",
    openDate: decodeText(row.Open) || "—",
    closeDate: decodeText(row.Close) || "—",
    boaDate: decodeText(row["BoA Dt"]) || "—",
    listingDate: decodeText(row.Listing) || "—",
    sortOpenDate: row["~Srt_Open"] || "",
    updatedOn: decodeText(row["Updated-On"]) || "—",
    ratingText: ratingRaw || "—",
    fireCount,
    anchorText: anchorYes ? "Yes" : anchorRaw.includes("❌") ? "No" : anchorRaw || "—",
    anchorYes,
    allotmentUrl: parsedName.allotmentUrl,
  };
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

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined && text !== null) el.textContent = text;
  return el;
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

function getFilteredItems() {
  const query = state.search.trim().toLowerCase();

  const filtered = state.items.filter((item) => {
    if (state.category !== "ALL" && item.category !== state.category) return false;
    if (state.status !== "ALL" && item.statusInfo.group !== state.status) return false;
    if (query && !item.name.toLowerCase().includes(query) && !item.exchangeLabel.toLowerCase().includes(query)) {
      return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (state.sort) {
    case "gmp_pct_desc":
      sorted.sort((a, b) => (b.gmpPct ?? -999) - (a.gmpPct ?? -999));
      break;
    case "gmp_rs_desc":
      sorted.sort((a, b) => (b.estGmpRs ?? -999999) - (a.estGmpRs ?? -999999));
      break;
    case "max_gmp_desc":
      sorted.sort((a, b) => (b.maxGmp ?? -999999) - (a.maxGmp ?? -999999));
      break;
    case "sub_desc":
      sorted.sort((a, b) => b.subNum - a.subNum);
      break;
    case "open_desc":
      sorted.sort((a, b) => b.sortOpenDate.localeCompare(a.sortOpenDate));
      break;
    default:
      sorted.sort((a, b) => b.order - a.order);
      break;
  }

  return sorted;
}

function updateStats() {
  if (!state.hasLoadedOnce) return;
  const all = state.items;
  const mainlineCount = all.filter((i) => i.category === "IPO").length;
  const smeCount = all.filter((i) => i.category === "SME").length;
  const openCount = all.filter((i) => i.statusInfo.group === "ACTIVE").length;
  const upcomingCount = all.filter((i) => i.statusInfo.group === "U").length;

  if (els.cntCatAll) els.cntCatAll.textContent = all.length;
  if (els.cntCatIpo) els.cntCatIpo.textContent = mainlineCount;
  if (els.cntCatSme) els.cntCatSme.textContent = smeCount;

  els.statTotal.textContent = all.length || "0";
  els.statSplit.textContent = `Mainline: ${mainlineCount} • SME: ${smeCount}`;
  els.statOpen.textContent = openCount;
  els.statUpcoming.textContent = `Upcoming: ${upcomingCount}`;

  const withGmp = all.filter((i) => i.gmpPct != null);
  const topByPct = [...withGmp].sort((a, b) => (b.gmpPct ?? -1) - (a.gmpPct ?? -1))[0];
  if (topByPct) {
    els.statTopGmp.textContent = `${formatGmpAmount(topByPct.estGmpRs)} (+${topByPct.gmpPct.toFixed(2)}%)`;
    els.statTopName.textContent = topByPct.name;
  } else {
    els.statTopGmp.textContent = "—";
    els.statTopName.textContent = "No GMP data";
  }

  const positive = withGmp.filter((i) => i.gmpPct > 0);
  const avgPct = positive.length
    ? positive.reduce((sum, i) => sum + i.gmpPct, 0) / positive.length
    : 0;
  els.statPositive.textContent = `${positive.length} / ${all.length}`;
  els.statAvgGmp.textContent = positive.length ? `Avg +${avgPct.toFixed(1)}% (positive)` : "Avg: —";
}

function renderTable(rows) {
  els.ipoTableBody.textContent = "";
  const frag = document.createDocumentFragment();

  for (const item of rows) {
    const tr = document.createElement("tr");
    tr.addEventListener("click", () => openModal(item));

    // Company
    const tdCompany = document.createElement("td");
    const compCell = createEl("div", "company-cell");
    compCell.appendChild(createEl("span", "company-title", item.name));
    compCell.appendChild(buildBadges(item));
    tdCompany.appendChild(compCell);
    tr.appendChild(tdCompany);

    // Issue Price
    const tdPrice = createEl("td", "num mono", formatINR(item.price));
    tr.appendChild(tdPrice);

    // Est. GMP
    const tdGmp = createEl("td", "num");
    const tone = getGmpTone(item.gmpPct, item.estGmpRs);
    const gmpBox = createEl("div", `gmp-box ${tone}`);
    gmpBox.appendChild(createEl("span", "gmp-main", formatGmpAmount(item.estGmpRs)));
    gmpBox.appendChild(
      createEl(
        "span",
        "gmp-pct",
        item.gmpPct != null ? `${item.gmpPct >= 0 ? "+" : ""}${item.gmpPct.toFixed(2)}%` : "—"
      )
    );
    tdGmp.appendChild(gmpBox);
    tr.appendChild(tdGmp);

    // Est. Listing
    const tdEstList = createEl("td", "num");
    const listWrap = createEl("div", "sub-cell");
    listWrap.appendChild(createEl("span", "mono", formatINR(item.estListingPrice, 2)));
    listWrap.appendChild(createEl("span", "muted-small", `Upd: ${item.updatedOn}`));
    tdEstList.appendChild(listWrap);
    tr.appendChild(tdEstList);

    // Profit / Lot
    const tdProfit = createEl("td", "num");
    const profWrap = createEl("div", "sub-cell");
    profWrap.appendChild(
      createEl(
        "span",
        `mono ${item.estProfitLot > 0 ? "accent-emerald" : ""}`,
        item.estProfitLot != null ? formatINR(Math.round(item.estProfitLot)) : "—"
      )
    );
    profWrap.appendChild(
      createEl("span", "muted-small", item.minInvestment != null ? `Inv: ${formatINR(item.minInvestment)}` : "")
    );
    tdProfit.appendChild(profWrap);
    tr.appendChild(tdProfit);

    // Peak GMP
    const tdMaxGmp = createEl("td", "num mono", item.maxGmp != null ? formatGmpAmount(item.maxGmp) : "—");
    tr.appendChild(tdMaxGmp);

    // Subscription
    const tdSub = createEl("td", "num mono", item.subText);
    tr.appendChild(tdSub);

    // Size & Lot
    const tdSize = createEl("td", "num");
    const sizeWrap = createEl("div", "sub-cell");
    sizeWrap.appendChild(createEl("span", "", item.ipoSize));
    sizeWrap.appendChild(createEl("span", "muted-small", item.lot != null ? `Lot: ${item.lot}` : "Lot: —"));
    tdSize.appendChild(sizeWrap);
    tr.appendChild(tdSize);

    // Dates
    const tdDates = createEl("td", "dates-cell");
    const dateWrap = createEl("div");
    dateWrap.appendChild(createEl("div", "", `${item.openDate} → ${item.closeDate}`));
    dateWrap.appendChild(createEl("div", "muted-small", `List: ${item.listingDate}`));
    tdDates.appendChild(dateWrap);
    tr.appendChild(tdDates);

    // Rating
    const tdRating = createEl("td", "rating-fire", item.ratingText);
    tr.appendChild(tdRating);

    // Action
    const tdAction = document.createElement("td");
    const btn = createEl("button", "btn btn-secondary detail-btn", "Details");
    btn.type = "button";
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      openModal(item);
    });
    tdAction.appendChild(btn);
    tr.appendChild(tdAction);

    frag.appendChild(tr);
  }

  els.ipoTableBody.appendChild(frag);
}

function renderCards(rows) {
  els.cardsGrid.textContent = "";
  const frag = document.createDocumentFragment();

  for (const item of rows) {
    const card = createEl("article", "ipo-card card");
    card.addEventListener("click", () => openModal(item));

    const head = createEl("div", "ipo-card-head");
    const titleWrap = createEl("div");
    titleWrap.appendChild(createEl("div", "company-title", item.name));
    titleWrap.appendChild(buildBadges(item));
    head.appendChild(titleWrap);

    if (item.fireCount > 0) {
      head.appendChild(createEl("span", "rating-fire", item.ratingText));
    }
    card.appendChild(head);

    // GMP Hero
    const hero = createEl("div", "gmp-hero");
    const left = createEl("div", "gmp-hero-item");
    left.appendChild(createEl("span", "gmp-hero-label", "Est. GMP (% & ₹)"));
    const gmpStr = `${formatGmpAmount(item.estGmpRs)} (${
      item.gmpPct != null ? `${item.gmpPct >= 0 ? "+" : ""}${item.gmpPct.toFixed(2)}%` : "—"
    })`;
    const leftVal = createEl("span", `gmp-hero-val ${item.gmpPct > 0 ? "accent-emerald" : ""}`, gmpStr);
    left.appendChild(leftVal);

    const right = createEl("div", "gmp-hero-item");
    right.appendChild(createEl("span", "gmp-hero-label", "Est. Profit / Lot"));
    const rightVal = createEl(
      "span",
      `gmp-hero-val ${item.estProfitLot > 0 ? "accent-emerald" : ""}`,
      item.estProfitLot != null ? formatINR(Math.round(item.estProfitLot)) : "—"
    );
    right.appendChild(rightVal);

    hero.appendChild(left);
    hero.appendChild(right);
    card.appendChild(hero);

    // Meta Grid
    const meta = createEl("div", "card-meta-grid");
    const metaItems = [
      ["Price", formatINR(item.price)],
      ["Est. Listing", formatINR(item.estListingPrice, 2)],
      ["Peak GMP", formatGmpAmount(item.maxGmp)],
      ["Lot / Min Inv", item.lot != null ? `${item.lot} (${formatINR(item.minInvestment)})` : "—"],
      ["Subscription", item.subText],
      ["Issue Size", item.ipoSize],
    ];
    for (const [label, val] of metaItems) {
      const cell = createEl("div", "meta-cell");
      cell.appendChild(createEl("span", "meta-label", label));
      cell.appendChild(createEl("span", "meta-val", val));
      meta.appendChild(cell);
    }
    card.appendChild(meta);

    // Footer
    const foot = createEl("div", "ipo-card-foot");
    foot.appendChild(createEl("span", "", `${item.openDate} – ${item.closeDate} • List ${item.listingDate}`));
    foot.appendChild(createEl("span", "", `Upd ${item.updatedOn}`));
    card.appendChild(foot);

    frag.appendChild(card);
  }

  els.cardsGrid.appendChild(frag);
}

function render() {
  const rows = getFilteredItems();
  const isEmpty = rows.length === 0;

  if (isEmpty) {
    if (!state.hasLoadedOnce) {
      els.emptyTitle.textContent = "Enter a URL to scan";
      els.emptySub.textContent =
        "Paste a valid link above and click Scan URL to inspect the endpoint response.";
    } else {
      els.emptyTitle.textContent = "No IPOs match your current filters";
      els.emptySub.textContent = "Try switching category/status filters or clearing your search query.";
    }
  }

  els.emptyState.hidden = !isEmpty;
  els.tableWrapper.hidden = isEmpty || state.view !== "table";
  els.cardsGrid.hidden = isEmpty || state.view !== "cards";

  els.viewTableBtn.classList.toggle("active", state.view === "table");
  els.viewCardsBtn.classList.toggle("active", state.view === "cards");

  if (!isEmpty) {
    if (state.view === "table") renderTable(rows);
    else renderCards(rows);
  }
}

function openModal(item) {
  els.modalBadges.textContent = "";
  els.modalBadges.appendChild(buildBadges(item));
  els.modalCompanyName.textContent = item.name;
  els.modalBody.textContent = "";

  // Top GMP Highlight Banner
  const gmpBanner = createEl("div", "modal-gmp-banner");
  const bannerStats = [
    [
      "Current Est. GMP",
      `${formatGmpAmount(item.estGmpRs)} (${item.gmpPct != null ? `${item.gmpPct.toFixed(2)}%` : "—"})`,
      item.gmpPct > 0 ? "accent-emerald" : "",
    ],
    ["Est. Listing Price", formatINR(item.estListingPrice, 2), ""],
    [
      "Est. Profit / 1 Lot",
      item.estProfitLot != null ? formatINR(Math.round(item.estProfitLot)) : "—",
      item.estProfitLot > 0 ? "accent-emerald" : "",
    ],
  ];
  for (const [lbl, val, extraCls] of bannerStats) {
    const box = createEl("div", "gmp-hero-item");
    box.appendChild(createEl("span", "gmp-hero-label", lbl));
    box.appendChild(createEl("span", `gmp-hero-val ${extraCls}`, val));
    gmpBanner.appendChild(box);
  }
  els.modalBody.appendChild(gmpBanner);

  // Details Grid
  const grid = createEl("div", "modal-details-grid");
  const detailRows = [
    ["Category & Exchange", `${item.category === "SME" ? "SME" : "Mainline"} (${item.exchangeLabel})`],
    ["Issue Price", formatINR(item.price)],
    ["Peak Recorded GMP", formatGmpAmount(item.maxGmp)],
    ["Lot Size & Min Investment", item.lot != null ? `${item.lot} shares (${formatINR(item.minInvestment)})` : "—"],
    ["IPO Size", item.ipoSize],
    ["Subscription", item.subText],
    ["P/E Ratio", item.pe],
    ["Anchor Investor", item.anchorText],
    ["Open Date", item.openDate],
    ["Close Date", item.closeDate],
    ["Allotment (BoA) Date", item.boaDate],
    ["Listing Date", item.listingDate],
    ["Fire Rating", item.ratingText],
    ["GMP Updated On", item.updatedOn],
  ];

  for (const [lbl, val] of detailRows) {
    const box = createEl("div", "detail-box");
    box.appendChild(createEl("span", "meta-label", lbl));
    box.appendChild(createEl("span", "meta-val", val));
    grid.appendChild(box);
  }
  els.modalBody.appendChild(grid);

  if (item.allotmentUrl) {
    els.modalAllotmentLink.href = item.allotmentUrl;
    els.modalAllotmentLink.hidden = false;
  } else {
    els.modalAllotmentLink.hidden = true;
  }

  els.detailModal.hidden = false;
}

function closeModal() {
  els.detailModal.hidden = true;
}

function showBanner(type, message) {
  if (!message) {
    els.statusBanner.hidden = true;
    els.statusBanner.textContent = "";
    els.statusBanner.className = "status-banner";
    return;
  }
  els.statusBanner.hidden = false;
  els.statusBanner.className = `status-banner ${type}`;
  els.statusBanner.textContent = message;
}

function setLoading(isLoading) {
  state.loading = isLoading;
  els.fetchBtn.disabled = isLoading;
  els.fetchBtn.classList.toggle("loading", isLoading);
  const idleLabel = state.hasLoadedOnce ? "Fetch IPOs" : "Scan URL";
  const busyLabel = state.hasLoadedOnce ? "Fetching..." : "Scanning...";
  els.fetchBtn.querySelector(".btn-text").textContent = isLoading ? busyLabel : idleLabel;
}

async function fetchIpoData(url) {
  const trimmed = (url || "").trim();
  if (!trimmed) {
    showBanner("error", "Please enter a valid URL.");
    return;
  }

  setLoading(true);
  showBanner(null, "");

  try {
    const res = await fetch(trimmed, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} (${res.statusText || "Request failed"})`);
    }

    const payload = await res.json();
    const rawRows = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.reportTableData)
      ? payload.reportTableData
      : null;

    if (!rawRows || !rawRows.length) {
      throw new Error("Unsupported or empty response structure.");
    }

    const looksValid = rawRows.some(
      (row) =>
        row &&
        typeof row === "object" &&
        ("Name" in row || "~ipo_name" in row || "~gmp_percent_calc" in row || "Price (₹)" in row)
    );
    if (!looksValid) {
      throw new Error("Unsupported response structure.");
    }

    localStorage.setItem(STORAGE_URL_KEY, trimmed);
    state.items = rawRows.map((row, idx) => normalizeRow(row, idx));
    state.hasLoadedOnce = true;
    setModeUI(true);

    if (payload.currentTime) {
      els.apiTimestamp.textContent = `Synced: ${payload.currentTime}`;
      els.apiTimestamp.hidden = false;
    } else {
      els.apiTimestamp.textContent = `Synced: ${new Date().toLocaleTimeString()}`;
      els.apiTimestamp.hidden = false;
    }

    updateStats();
    render();
  } catch (err) {
    console.error("URL Scan Error:", err);
    showBanner(
      "error",
      `Could not scan the URL (${err.message}). Make sure the link is valid, reachable, and allows CORS from your browser.`
    );
  } finally {
    setLoading(false);
  }
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  els.themeIcon.textContent = theme === "dark" ? "☀️" : "🌙";
  localStorage.setItem(STORAGE_THEME_KEY, theme);
}

function clearAll() {
  localStorage.removeItem(STORAGE_URL_KEY);
  els.apiUrlInput.value = "";
  state.items = [];
  state.hasLoadedOnce = false;
  state.category = "ALL";
  state.status = "ALL";
  state.search = "";
  state.sort = "default";
  els.searchInput.value = "";
  els.apiTimestamp.hidden = true;
  els.apiTimestamp.textContent = "";
  showBanner(null, "");
  setModeUI(false);
  render();
  els.apiUrlInput.focus();
}

function init() {
  const savedTheme = localStorage.getItem(STORAGE_THEME_KEY) || "light";
  applyTheme(savedTheme);

  const savedUrl = localStorage.getItem(STORAGE_URL_KEY) || "";
  els.apiUrlInput.value = savedUrl;

  els.apiForm.addEventListener("submit", (e) => {
    e.preventDefault();
    fetchIpoData(els.apiUrlInput.value);
  });

  els.clearUrlBtn.addEventListener("click", clearAll);

  els.themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") || "light";
    applyTheme(current === "dark" ? "light" : "dark");
  });

  els.categoryFilter.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-category]");
    if (!btn) return;
    els.categoryFilter.querySelectorAll("[data-category]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.category;
    render();
  });

  els.statusFilter.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-status]");
    if (!btn) return;
    els.statusFilter.querySelectorAll("[data-status]").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.status = btn.dataset.status;
    render();
  });

  els.searchInput.addEventListener("input", (e) => {
    state.search = e.target.value;
    render();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });

  els.viewTableBtn.addEventListener("click", () => {
    state.view = "table";
    localStorage.setItem(STORAGE_VIEW_KEY, "table");
    render();
  });

  els.viewCardsBtn.addEventListener("click", () => {
    state.view = "cards";
    localStorage.setItem(STORAGE_VIEW_KEY, "cards");
    render();
  });

  els.closeModalBtn.addEventListener("click", closeModal);
  els.modalDoneBtn.addEventListener("click", closeModal);
  els.detailModal.addEventListener("click", (e) => {
    if (e.target === els.detailModal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.detailModal.hidden) closeModal();
  });

  setModeUI(false);
  render();
  if (savedUrl) {
    fetchIpoData(savedUrl);
  }
}

init();
