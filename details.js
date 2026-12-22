const els = {
  themeToggle: document.getElementById("themeToggle"),
  themeIcon: document.getElementById("themeIcon"),
  detailTitle: document.getElementById("detailTitle"),
  detailSubtitle: document.getElementById("detailSubtitle"),
  detailActionLink: document.getElementById("detailActionLink"),
  detailBadgesWrap: document.getElementById("detailBadgesWrap"),
  detailBadges: document.getElementById("detailBadges"),
  detailBanner: document.getElementById("detailBanner"),
  detailTabs: document.getElementById("detailTabs"),
  overviewTabPanel: document.getElementById("overviewTabPanel"),
  subscriptionTabPanel: document.getElementById("subscriptionTabPanel"),
  detailGridCard: document.getElementById("detailGridCard"),
  detailGridHeading: document.getElementById("detailGridHeading"),
  detailGrid: document.getElementById("detailGrid"),
  subscriptionCard: document.getElementById("subscriptionCard"),
  allotmentCard: document.getElementById("allotmentCard"),
  detailEmpty: document.getElementById("detailEmpty"),
  detailFooter: document.getElementById("detailFooter"),
};

const detailState = {
  activeTab: "overview",
  subscriptionRequested: false,
  allotmentBaseUrl: "",
  item: null,
};

function sanitizeHtmlToFragment(html) {
  const frag = document.createDocumentFragment();
  if (!html) return frag;
  const doc = domParser.parseFromString(String(html), "text/html");
  const allowedTags = new Set(["P", "H3", "H4", "OL", "UL", "LI", "B", "STRONG", "EM", "BR", "A"]);

  function cloneSafe(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || "");
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }

    const tag = node.tagName.toUpperCase();
    if (!allowedTags.has(tag)) {
      const spanFrag = document.createDocumentFragment();
      for (const child of node.childNodes) {
        const safeChild = cloneSafe(child);
        if (safeChild) spanFrag.appendChild(safeChild);
      }
      return spanFrag;
    }

    if (tag === "BR") return document.createElement("br");

    const el = document.createElement(tag.toLowerCase());
    if (tag === "A") {
      const href = (node.getAttribute("href") || "").trim();
      if (href.startsWith("http://") || href.startsWith("https://")) {
        el.href = href;
        el.target = "_blank";
        el.rel = "noopener noreferrer";
      } else {
        const spanFrag = document.createDocumentFragment();
        for (const child of node.childNodes) {
          const safeChild = cloneSafe(child);
          if (safeChild) spanFrag.appendChild(safeChild);
        }
        return spanFrag;
      }
    }

    for (const child of node.childNodes) {
      const safeChild = cloneSafe(child);
      if (safeChild) el.appendChild(safeChild);
    }
    return el;
  }

  for (const child of doc.body.childNodes) {
    const safeChild = cloneSafe(child);
    if (safeChild) frag.appendChild(safeChild);
  }
  return frag;
}

function renderAllotmentSection(container, data, item) {
  container.textContent = "";
  container.appendChild(createEl("h2", "section-heading", "Allotment & Registrar Details"));

  const details = Array.isArray(data?.allotmentStatusDetails) ? data.allotmentStatusDetails[0] : null;
  if (!details && !data?.descTop) {
    container.appendChild(createEl("p", "allotment-status-msg", "No allotment details available."));
    return;
  }

  if (details) {
    const regGrid = createEl("div", "modal-details-grid");

    const regBox = createEl("div", "detail-box");
    regBox.appendChild(createEl("span", "meta-label", "Registrar"));
    if (details.reg_website && details.reg_website.startsWith("http")) {
      const a = createEl("a", "meta-val allotment-link", details.reg_comp_short_name || "Registrar Website ↗");
      a.href = details.reg_website;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      regBox.appendChild(a);
    } else {
      regBox.appendChild(createEl("span", "meta-val", details.reg_comp_short_name || "—"));
    }
    regGrid.appendChild(regBox);

    const emailBox = createEl("div", "detail-box");
    emailBox.appendChild(createEl("span", "meta-label", "Registrar Email"));
    if (details.registrar_email) {
      const mail = createEl("a", "meta-val allotment-link", details.registrar_email);
      mail.href = `mailto:${details.registrar_email}`;
      emailBox.appendChild(mail);
    } else {
      emailBox.appendChild(createEl("span", "meta-val", "—"));
    }
    regGrid.appendChild(emailBox);

    const boaBox = createEl("div", "detail-box");
    boaBox.appendChild(createEl("span", "meta-label", "Allotment Finalization"));
    boaBox.appendChild(createEl("span", "meta-val", details.timetable_boa_dt || item.boaDate || "—"));
    regGrid.appendChild(boaBox);

    const listBox = createEl("div", "detail-box");
    listBox.appendChild(createEl("span", "meta-label", "Expected Listing"));
    listBox.appendChild(createEl("span", "meta-val", details.timetable_listing_dt || item.listingDate || "—"));
    regGrid.appendChild(listBox);

    container.appendChild(regGrid);

    if (!item.allotmentUrl && details.reg_website && details.reg_website.startsWith("http")) {
      els.detailActionLink.href = details.reg_website;
      els.detailActionLink.textContent = "Check Allotment ↗";
      els.detailActionLink.hidden = false;
    }
  }

  if (data.descTop) {
    container.appendChild(createEl("p", "allotment-desc", decodeText(data.descTop)));
  }

  if (data.descBottomHowTo) {
    const howTo = document.createElement("details");
    howTo.className = "allotment-howto";
    howTo.open = true;
    howTo.appendChild(createEl("summary", "", "How to check allotment status"));
    const body = createEl("div", "allotment-howto-body");
    body.appendChild(sanitizeHtmlToFragment(data.descBottomHowTo));
    howTo.appendChild(body);
    container.appendChild(howTo);
  }

  if (data.descBottomBoa) {
    const boa = document.createElement("details");
    boa.className = "allotment-howto";
    boa.appendChild(createEl("summary", "", "What is Basis of Allotment?"));
    const body = createEl("div", "allotment-howto-body");
    body.appendChild(sanitizeHtmlToFragment(data.descBottomBoa));
    boa.appendChild(body);
    container.appendChild(boa);
  }
}

function isNonZeroStat(val) {
  if (val == null) return false;
  const num = parseNumber(val);
  return num != null && num > 0;
}

function formatTimes(val) {
  if (val == null || val === "") return "—";
  const str = String(val).trim();
  return str.endsWith("x") ? str : `${str}x`;
}

function renderSubscriptionSection(container, payload) {
  container.textContent = "";

  const header = createEl("div", "sub-section-header");
  header.appendChild(createEl("h2", "section-heading", "Live Subscription Details"));

  const rows = Array.isArray(payload?.data?.ipoBiddingData) ? payload.data.ipoBiddingData : [];
  if (!rows.length) {
    container.appendChild(header);
    container.appendChild(createEl("p", "allotment-status-msg", "No subscription data available."));
    return;
  }

  const latest = rows[rows.length - 1];
  const metaText = [latest.bid_date ? `As of ${latest.bid_date}` : "", latest.ipo_listing_at || ""]
    .filter(Boolean)
    .join(" • ");
  if (metaText) {
    header.appendChild(createEl("span", "muted-small mono", metaText));
  }
  container.appendChild(header);

  // Category Breakdown Table (Latest Day)
  const categories = [
    { label: "QIB", offered: latest.qib_offered, bid: latest.qib_shares_bid_for, amt: latest.qib_bid_amt, times: latest.qib },
    { label: "NII (HNI)", offered: latest.nii_offered, bid: latest.nii_shares_bid_for, amt: latest.nii_bid_amt, times: latest.nii },
    { label: "— Small NII", offered: latest.nii_offered_small, bid: latest.nii_shares_bid_for_small, amt: latest.nii_bid_amt_small, times: latest.nii_small, indent: true },
    { label: "— Big NII", offered: latest.nii_offered_big, bid: latest.nii_shares_bid_for_big, amt: latest.nii_bid_amt_big, times: latest.nii_big, indent: true },
    { label: "Retail (RII)", offered: latest.rii_offered, bid: latest.rii_shares_bid_for, amt: latest.rii_bid_amt, times: latest.rii },
  ];

  if (isNonZeroStat(latest.emp_offered) || isNonZeroStat(latest.emp_shares_bid_for)) {
    categories.push({ label: "Employees", offered: latest.emp_offered, bid: latest.emp_shares_bid_for, amt: latest.emp_bid_amt, times: latest.emp });
  }
  if (isNonZeroStat(latest.shareholder_offered) || isNonZeroStat(latest.shareholder_shares_bid)) {
    categories.push({ label: "Shareholders", offered: latest.shareholder_offered, bid: latest.shareholder_shares_bid, amt: latest.shareholder_bid_amt, times: latest.shareholder });
  }
  if (isNonZeroStat(latest.other_offered) || isNonZeroStat(latest.other_shares_bid_for)) {
    categories.push({ label: "Others", offered: latest.other_offered, bid: latest.other_shares_bid_for, amt: latest.other_bid_amt, times: latest.other });
  }

  const catWrap = createEl("div", "detail-table-wrap");
  const catTable = createEl("table", "ipo-table detail-sub-table");
  const catHead = document.createElement("thead");
  const chRow = document.createElement("tr");
  for (const [lbl, cls] of [
    ["Category", ""],
    ["Subscription", "num"],
    ["Shares Offered", "num"],
    ["Shares Bid", "num"],
    ["Bid Amt (₹ Cr)", "num"],
  ]) {
    chRow.appendChild(createEl("th", cls, lbl));
  }
  catHead.appendChild(chRow);
  catTable.appendChild(catHead);

  const catBody = document.createElement("tbody");
  for (const c of categories) {
    const tr = document.createElement("tr");
    tr.appendChild(createEl("td", c.indent ? "sub-indent muted-small" : "fw-semibold", c.label));
    tr.appendChild(
      createEl("td", `num mono ${isNonZeroStat(c.times) ? "accent-emerald" : ""}`, formatTimes(c.times))
    );
    tr.appendChild(createEl("td", "num mono", c.offered || "—"));
    tr.appendChild(createEl("td", "num mono", c.bid || "—"));
    tr.appendChild(createEl("td", "num mono", c.amt || "—"));
    catBody.appendChild(tr);
  }

  const totalTr = createEl("tr", "total-row");
  totalTr.appendChild(createEl("td", "fw-bold", "Total"));
  totalTr.appendChild(createEl("td", "num mono fw-bold accent-emerald", formatTimes(latest.total)));
  totalTr.appendChild(createEl("td", "num mono fw-bold", latest.total_offered || "—"));
  totalTr.appendChild(createEl("td", "num mono fw-bold", latest.total_shares_bid_for || "—"));
  totalTr.appendChild(createEl("td", "num mono fw-bold", latest.total_bid_amt || "—"));
  catBody.appendChild(totalTr);

  catTable.appendChild(catBody);
  catWrap.appendChild(catTable);
  container.appendChild(catWrap);

  // Day-wise Bidding Trend Table
  container.appendChild(createEl("h3", "allotment-title", "Day-by-Day Subscription Trend"));
  const dayWrap = createEl("div", "detail-table-wrap");
  const dayTable = createEl("table", "ipo-table detail-sub-table");
  const dayHead = document.createElement("thead");
  const dhRow = document.createElement("tr");
  for (const [lbl, cls] of [
    ["Day", ""],
    ["Updated On", ""],
    ["QIB", "num"],
    ["NII", "num"],
    ["S-NII", "num"],
    ["B-NII", "num"],
    ["Retail", "num"],
    ["Total", "num"],
  ]) {
    dhRow.appendChild(createEl("th", cls, lbl));
  }
  dayHead.appendChild(dhRow);
  dayTable.appendChild(dayHead);

  const dayBody = document.createElement("tbody");
  rows.forEach((r, idx) => {
    const isLatest = idx === rows.length - 1;
    const tr = createEl("tr", isLatest ? "total-row" : "");
    tr.appendChild(createEl("td", "fw-semibold", `Day ${r.Seq || idx + 1}`));
    tr.appendChild(createEl("td", "muted-small mono", r.bid_date || "—"));
    tr.appendChild(createEl("td", "num mono", formatTimes(r.qib)));
    tr.appendChild(createEl("td", "num mono", formatTimes(r.nii)));
    tr.appendChild(createEl("td", "num mono", formatTimes(r.nii_small)));
    tr.appendChild(createEl("td", "num mono", formatTimes(r.nii_big)));
    tr.appendChild(createEl("td", "num mono", formatTimes(r.rii)));
    tr.appendChild(createEl("td", "num mono fw-bold accent-emerald", formatTimes(r.total)));
    dayBody.appendChild(tr);
  });

  dayTable.appendChild(dayBody);
  dayWrap.appendChild(dayTable);
  container.appendChild(dayWrap);
}

async function loadSubscriptionDetails(container, baseUrl, item) {
  container.hidden = false;
  container.textContent = "";
  container.appendChild(createEl("h2", "section-heading", "Live Subscription Details"));
  container.appendChild(createEl("p", "allotment-status-msg", "Loading subscription details..."));

  if (item.rawId == null || !baseUrl) {
    container.textContent = "";
    container.appendChild(createEl("h2", "section-heading", "Live Subscription Details"));
    container.appendChild(
      createEl("p", "allotment-status-msg", "Subscription details are not available for this item.")
    );
    return;
  }

  try {
    const url = `${baseUrl}/cloud/v2/ipo/ipo-subscription-read/${encodeURIComponent(String(item.rawId))}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (data?.msg !== 1) {
      throw new Error("Unavailable");
    }
    renderSubscriptionSection(container, data);
  } catch (err) {
    console.warn("Subscription details fetch skipped/failed:", err);
    container.textContent = "";
    container.appendChild(createEl("h2", "section-heading", "Live Subscription Details"));
    container.appendChild(
      createEl("p", "allotment-status-msg", "Subscription details could not be loaded for this issue.")
    );
  }
}

function switchDetailTab(tabName) {
  detailState.activeTab = tabName;
  const isSub = tabName === "subscription";

  els.overviewTabPanel.hidden = isSub;
  els.subscriptionTabPanel.hidden = !isSub;

  els.detailTabs.querySelectorAll("[data-tab]").forEach((btn) => {
    const active = btn.dataset.tab === tabName;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-selected", String(active));
  });

  if (isSub && !detailState.subscriptionRequested) {
    detailState.subscriptionRequested = true;
    loadSubscriptionDetails(els.subscriptionCard, detailState.allotmentBaseUrl, detailState.item);
  }
}

function buildDetailTabs() {
  els.detailTabs.textContent = "";
  const tabs = [
    ["overview", "Overview & Allotment"],
    ["subscription", "Live Subscription Details"],
  ];

  for (const [id, label] of tabs) {
    const btn = createEl("button", `seg-btn${id === "overview" ? " active" : ""}`, label);
    btn.type = "button";
    btn.dataset.tab = id;
    btn.setAttribute("role", "tab");
    btn.setAttribute("aria-selected", String(id === "overview"));
    btn.addEventListener("click", () => switchDetailTab(id));
    els.detailTabs.appendChild(btn);
  }

  els.detailTabs.hidden = false;
}

async function loadAllotmentDetails(container, allotmentBaseUrl, item) {
  container.hidden = false;
  container.textContent = "";
  container.appendChild(createEl("h2", "section-heading", "Allotment & Registrar Details"));
  container.appendChild(createEl("p", "allotment-status-msg", "Loading allotment details..."));

  try {
    const url = `${allotmentBaseUrl}/cloud/v2/ipo/ipo-allotment-read/${encodeURIComponent(String(item.rawId))}`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const data = await res.json();
    if (data?.msg !== 1) {
      throw new Error("Unavailable");
    }
    renderAllotmentSection(container, data, item);
  } catch (err) {
    console.warn("Allotment details fetch skipped/failed:", err);
    container.textContent = "";
    container.appendChild(createEl("h2", "section-heading", "Allotment & Registrar Details"));
    container.appendChild(
      createEl("p", "allotment-status-msg", "Allotment details could not be loaded for this issue.")
    );
  }
}

function renderDetailPage(item, allotmentBaseUrl) {
  document.title = `${item.name} — IPO & GMP Details`;
  els.detailTitle.textContent = item.name;
  els.detailSubtitle.textContent = `${item.category === "SME" ? "SME" : "Mainline"} (${item.exchangeLabel}) • ${item.statusInfo.label}`;

  els.detailBadges.textContent = "";
  els.detailBadges.appendChild(buildBadges(item));

  els.detailBanner.textContent = "";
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
    els.detailBanner.appendChild(box);
  }
  els.detailBadgesWrap.hidden = false;

  els.detailGridHeading.textContent = "Issue & Valuation Details";
  els.detailGrid.textContent = "";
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
    els.detailGrid.appendChild(box);
  }
  els.detailGridCard.hidden = false;

  if (item.allotmentUrl) {
    els.detailActionLink.href = item.allotmentUrl;
    els.detailActionLink.textContent = "Check Allotment ↗";
    els.detailActionLink.hidden = false;
  }

  els.detailFooter.textContent =
    "Data fetched directly in-browser from the URL you provided. For informational tracking only — verify details before investing.";

  detailState.item = item;
  detailState.allotmentBaseUrl = allotmentBaseUrl;
  detailState.subscriptionRequested = false;
  buildDetailTabs();
  switchDetailTab("overview");

  if (item.rawId != null && allotmentBaseUrl) {
    loadAllotmentDetails(els.allotmentCard, allotmentBaseUrl, item);
  }
}

function init() {
  initThemeToggle(els.themeToggle, els.themeIcon);

  const params = new URLSearchParams(window.location.search);
  const targetId = params.get("id");

  let cached = null;
  try {
    cached = JSON.parse(localStorage.getItem(STORAGE_ITEMS_KEY) || "null");
  } catch (_) {}

  const items = Array.isArray(cached?.items) ? cached.items : [];
  const item = targetId != null ? items.find((x) => String(x.id) === String(targetId)) : null;

  if (!item) {
    els.detailEmpty.hidden = false;
    return;
  }

  renderDetailPage(item, cached?.allotmentBaseUrl || "");
}

init();
