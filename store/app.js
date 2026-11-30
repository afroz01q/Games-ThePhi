(function () {
  "use strict";

  const games = Array.isArray(window.PLAYSTORE_GAMES) ? window.PLAYSTORE_GAMES : [];
  const FEATURED_SLUGS = [
    "minecraft-1.12",
    "mario-64",
    "subway-surfers",
    "undertale",
    "angry-birds",
    "geometry-dash",
    "drift-hunters",
    "moto-x3m",
    "block-blast",
    "bitlife",
    "superhot",
    "venge-io",
  ];

  const HERO_GRADIENTS = [
    "linear-gradient(135deg, #065f46 0%, #01875f 52%, #0284c7 100%)",
    "linear-gradient(135deg, #4c1d95 0%, #7c3aed 55%, #db2777 100%)",
    "linear-gradient(135deg, #0f172a 0%, #1d4ed8 55%, #0891b2 100%)",
    "linear-gradient(135deg, #7f1d1d 0%, #dc2626 52%, #ea580c 100%)",
    "linear-gradient(135deg, #14532d 0%, #059669 55%, #0d9488 100%)",
    "linear-gradient(135deg, #1e1b4b 0%, #4338ca 55%, #7e22ce 100%)",
  ];

  const SVG_ICONS = {
    play: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.3" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    star: `<svg class="star-svg" viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8-6.2-3.3-6.2 3.3 1.2-6.8-5-4.9 6.9-1z"/></svg>`,
    spark: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"/></svg>`,
  };

  const CATEGORY_ICONS = {
    All: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>`,
    "Arcade & Action": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 12h4m-2-2v4m7-3h.01M17 13h.01" stroke-linecap="round"/><rect x="2" y="6" width="20" height="12" rx="6"/></svg>`,
    "Platformer & Parkour": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 18h5v-4h5v-4h6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    "Racing & Driving": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 17H3v-5l2-4h10l4 4h2v5h-2m-4 0H9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    "Puzzle & Logic": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4a2 2 0 1 1 4 0h2v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 1 0-4V4h10z"/></svg>`,
    "Simulation & Sandbox": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2l9 5v10l-9 5-9-5V7l9-5zm0 20V12m9-5l-9 5-9-5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    Sports: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a15 15 0 0 1 0 18M12 3a15 15 0 0 0 0 18M3 12h18"/></svg>`,
    "Idle & Tycoon": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    Shooter: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3" stroke-linecap="round"/></svg>`,
    "Strategy & Defense": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    "Multiplayer & .io": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20v-1a5 5 0 0 1 10 0v1m3 0v-1a4 4 0 0 1 5-3.8" stroke-linecap="round"/></svg>`,
    "Retro & Emulators": `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 10h2m-1-1v2m5 0h2m-2-2h2" stroke-linecap="round"/></svg>`,
  };

  const state = {
    tab: "all",
    category: "All",
    search: "",
    sort: "popular",
    view: "grid",
    chartsExpanded: false,
    spotlightIdx: 0,
    activeGame: null,
  };

  let spotlightTimer = null;

  const els = {
    heroSection: document.getElementById("heroSection"),
    spotlightBox: document.getElementById("spotlightBox"),
    heroTrack: document.getElementById("heroTrack"),
    heroPrev: document.getElementById("heroPrev"),
    heroNext: document.getElementById("heroNext"),
    bentoTotalCount: document.getElementById("bentoTotalCount"),
    bentoTotalSize: document.getElementById("bentoTotalSize"),
    bentoVaultCard: document.getElementById("bentoVaultCard"),
    bentoSurpriseCard: document.getElementById("bentoSurpriseCard"),
    bentoEditorCard: document.getElementById("bentoEditorCard"),
    chartsSection: document.getElementById("chartsSection"),
    chartsGrid: document.getElementById("chartsGrid"),
    viewAllChartsBtn: document.getElementById("viewAllChartsBtn"),
    catalogHeading: document.getElementById("catalogHeading"),
    categoryChips: document.getElementById("categoryChips"),
    sortSelect: document.getElementById("sortSelect"),
    viewBtns: document.querySelectorAll(".view-btn"),
    resultsMeta: document.getElementById("resultsMeta"),
    gamesGrid: document.getElementById("gamesGrid"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    searchInput: document.getElementById("searchInput"),
    searchKbd: document.getElementById("searchKbd"),
    searchClear: document.getElementById("searchClear"),
    statsText: document.getElementById("statsText"),
    footerCount: document.getElementById("footerCount"),
    randomGameBtn: document.getElementById("randomGameBtn"),
    themeToggle: document.getElementById("themeToggle"),
    themeIconMoon: document.getElementById("themeIconMoon"),
    themeIconSun: document.getElementById("themeIconSun"),
    navTabs: document.querySelectorAll(".nav-tab"),
    // Detail modal
    detailModal: document.getElementById("detailModal"),
    modalClose: document.getElementById("modalClose"),
    modalIcon: document.getElementById("modalIcon"),
    modalTitle: document.getElementById("modalTitle"),
    modalCategory: document.getElementById("modalCategory"),
    modalRating: document.getElementById("modalRating"),
    modalReviews: document.getElementById("modalReviews"),
    modalApkSize: document.getElementById("modalApkSize"),
    modalDownloadBtn: document.getElementById("modalDownloadBtn"),
    modalPlayBtn: document.getElementById("modalPlayBtn"),
    modalOpenTabBtn: document.getElementById("modalOpenTabBtn"),
    modalDesc: document.getElementById("modalDesc"),
    modalPkg: document.getElementById("modalPkg"),
    modalVersion: document.getElementById("modalVersion"),
    modalApkFile: document.getElementById("modalApkFile"),
    modalFiles: document.getElementById("modalFiles"),
    similarRow: document.getElementById("similarRow"),
    // Player overlay
    playerOverlay: document.getElementById("playerOverlay"),
    playerIcon: document.getElementById("playerIcon"),
    playerTitle: document.getElementById("playerTitle"),
    playerCategory: document.getElementById("playerCategory"),
    playerApkBtn: document.getElementById("playerApkBtn"),
    playerReloadBtn: document.getElementById("playerReloadBtn"),
    playerFullscreenBtn: document.getElementById("playerFullscreenBtn"),
    playerExternalBtn: document.getElementById("playerExternalBtn"),
    playerCloseBtn: document.getElementById("playerCloseBtn"),
    playerStage: document.getElementById("playerStage"),
    playerFrame: document.getElementById("playerFrame"),
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function apkSizeLabel(game) {
    return game.apkSizeText || game.sizeText || "APK";
  }

  function resolveApkUrl(game) {
    const host = window.location.hostname || "";
    if (host && host !== "127.0.0.1" && host !== "localhost") {
      if (host.endsWith(".github.io")) {
        const owner = host.split(".")[0];
        const parts = window.location.pathname.split("/").filter(Boolean);
        const repo = parts.length > 0 ? parts[0] : `${owner}.github.io`;
        return `https://github.com/${owner}/${repo}/releases/download/v1.0.0/${encodeURIComponent(game.apkFile)}`;
      }
      return `https://github.com/afroz01q/Games-ThePhi/releases/download/v1.0.0/${encodeURIComponent(game.apkFile)}`;
    }
    return game.apkUrl;
  }

  function formatReviews(n) {
    if (n >= 1000) return (n / 1000).toFixed(1) + "K reviews";
    return n + " reviews";
  }

  function getFeaturedList() {
    const bySlug = new Map(games.map((g) => [g.slug, g]));
    const featured = FEATURED_SLUGS.map((s) => bySlug.get(s)).filter(Boolean);
    if (featured.length < 6) {
      for (const g of games) {
        if (!featured.includes(g)) featured.push(g);
        if (featured.length >= 10) break;
      }
    }
    return featured;
  }

  function syncThemeIcons(theme) {
    const isDark = theme === "dark";
    els.themeIconMoon.hidden = isDark;
    els.themeIconSun.hidden = !isDark;
  }

  function initTheme() {
    const saved = localStorage.getItem("thephi_apps_theme");
    const initial =
      saved ||
      (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.setAttribute("data-theme", initial);
    syncThemeIcons(initial);

    els.themeToggle.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("thephi_apps_theme", next);
      syncThemeIcons(next);
    });
  }

  function renderSpotlight() {
    const featured = getFeaturedList().slice(0, 6);
    if (!featured.length) return;
    const idx = state.spotlightIdx % featured.length;
    const g = featured[idx];
    const bg = HERO_GRADIENTS[idx % HERO_GRADIENTS.length];
    els.spotlightBox.style.background = bg;

    els.spotlightBox.innerHTML = `
      <div class="spotlight-top">
        <span class="spotlight-pill">${SVG_ICONS.spark}<span>Spotlight Pick</span></span>
        <div class="spotlight-dots">
          ${featured
            .map(
              (item, i) =>
                `<button class="spotlight-dot ${i === idx ? "active" : ""}" data-spot="${i}" aria-label="Show ${esc(item.title)}"></button>`
            )
            .join("")}
        </div>
      </div>
      <div class="spotlight-main">
        <img class="spotlight-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" />
        <div>
          <h1 class="spotlight-title">${esc(g.title)}</h1>
          <div class="spotlight-meta">
            <span>${esc(g.category)}</span>
            <span>&middot;</span>
            <span>${g.rating} ★ (${formatReviews(g.reviews)})</span>
            <span>&middot;</span>
            <span>${esc(apkSizeLabel(g))} APK</span>
          </div>
          <p class="spotlight-desc">${esc(g.description)}</p>
        </div>
      </div>
      <div class="spotlight-actions">
        <button class="btn btn-white btn-lg" data-action="play" data-slug="${esc(g.slug)}">${SVG_ICONS.play}<span>Play Now</span></button>
        <a class="btn btn-glass btn-lg" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">${SVG_ICONS.download}<span>Download APK</span></a>
        <button class="btn btn-glass btn-lg" data-slug="${esc(g.slug)}">App Details</button>
      </div>
    `;
  }

  function startSpotlightRotation() {
    if (spotlightTimer) clearInterval(spotlightTimer);
    spotlightTimer = setInterval(() => {
      if (els.detailModal.hidden && els.playerOverlay.hidden && !els.heroSection.hidden) {
        state.spotlightIdx = (state.spotlightIdx + 1) % 6;
        renderSpotlight();
      }
    }, 6500);
  }

  function renderHero() {
    const featured = getFeaturedList();
    els.heroTrack.innerHTML = featured
      .map((g, idx) => {
        const bg = HERO_GRADIENTS[idx % HERO_GRADIENTS.length];
        return `
          <article class="hero-card" style="background: ${bg}" data-slug="${esc(g.slug)}">
            <div class="hero-top">
              <img class="hero-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
              <div>
                <span class="hero-badge">${esc(apkSizeLabel(g))} APK</span>
                <h3 class="hero-title">${esc(g.title)}</h3>
                <div class="hero-cat">${esc(g.category)} &middot; ${g.rating} ★</div>
              </div>
            </div>
            <p class="hero-desc">${esc(g.description)}</p>
            <div class="hero-actions">
              <button class="hero-btn hero-btn-play" data-action="play" data-slug="${esc(g.slug)}">${SVG_ICONS.play}<span>Play</span></button>
              <a class="hero-btn hero-btn-apk" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">${SVG_ICONS.download}<span>APK</span></a>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function getTopChartGames() {
    const featuredRank = new Map(FEATURED_SLUGS.map((s, i) => [s, i]));
    return [...games].sort((a, b) => {
      const fa = featuredRank.has(a.slug) ? featuredRank.get(a.slug) : 999;
      const fb = featuredRank.has(b.slug) ? featuredRank.get(b.slug) : 999;
      if (fa !== fb) return fa - fb;
      if (b.rating !== a.rating) return b.rating - a.rating;
      return b.reviews - a.reviews;
    });
  }

  function renderCharts() {
    const limit = state.chartsExpanded || state.tab === "charts" ? 18 : 9;
    const top = getTopChartGames().slice(0, limit);
    els.viewAllChartsBtn.querySelector("span").textContent = state.chartsExpanded ? "Show Top 9" : "Expand Chart";
    els.chartsGrid.innerHTML = top
      .map((g, idx) => {
        const rankClass = idx < 3 ? `rank-${idx + 1}` : "";
        return `
        <div class="chart-row" data-slug="${esc(g.slug)}">
          <div class="chart-rank ${rankClass}">${String(idx + 1).padStart(2, "0")}</div>
          <img class="chart-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
          <div class="chart-meta">
            <div class="chart-title">${esc(g.title)}</div>
            <div class="chart-sub">
              <span>${esc(g.category)}</span>
              <span>&middot;</span>
              <span>${g.rating} ★</span>
              <span>&middot;</span>
              <span>${esc(apkSizeLabel(g))}</span>
            </div>
          </div>
          <a class="chart-dl" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">APK</a>
        </div>
      `;
      })
      .join("");
  }

  function renderCategories() {
    const counts = new Map();
    for (const g of games) {
      counts.set(g.category, (counts.get(g.category) || 0) + 1);
    }
    const sortedCats = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const chips = [
      { name: "All", label: "All Games", count: games.length },
      ...sortedCats.map(([name, count]) => ({ name, label: name, count })),
    ];

    els.categoryChips.innerHTML = chips
      .map((c) => {
        const icon = CATEGORY_ICONS[c.name] || CATEGORY_ICONS.All;
        return `
          <button class="chip ${state.category === c.name ? "active" : ""}" data-cat="${esc(c.name)}">
            ${icon}
            <span>${esc(c.label)}</span>
            <span class="chip-count">${c.count}</span>
          </button>
        `;
      })
      .join("");
  }

  function getFilteredGames() {
    const q = state.search.trim().toLowerCase();
    const list = games.filter((g) => {
      if (state.category !== "All" && g.category !== state.category) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });

    const featuredRank = new Map(FEATURED_SLUGS.map((s, i) => [s, i]));
    if (state.sort === "popular") {
      list.sort((a, b) => {
        const fa = featuredRank.has(a.slug) ? featuredRank.get(a.slug) : 999;
        const fb = featuredRank.has(b.slug) ? featuredRank.get(b.slug) : 999;
        if (fa !== fb) return fa - fb;
        if (b.rating !== a.rating) return b.rating - a.rating;
        return a.title.localeCompare(b.title);
      });
    } else if (state.sort === "rating") {
      list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    } else if (state.sort === "az") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (state.sort === "size-asc") {
      list.sort((a, b) => (a.apkSizeBytes || a.sizeBytes) - (b.apkSizeBytes || b.sizeBytes));
    } else if (state.sort === "size-desc") {
      list.sort((a, b) => (b.apkSizeBytes || b.sizeBytes) - (a.apkSizeBytes || a.sizeBytes));
    }

    return list;
  }

  function renderGrid() {
    const list = getFilteredGames();
    const isFiltering = state.search.trim() !== "" || state.category !== "All";
    els.heroSection.hidden = isFiltering || state.tab === "charts" || state.tab === "apks";
    els.chartsSection.hidden = (isFiltering && state.tab !== "charts") || state.tab === "apks";

    els.gamesGrid.classList.toggle("list-view", state.view === "list");

    const modeLabel =
      state.tab === "apks"
        ? "APK Vault — Direct Android Packages"
        : state.category === "All"
        ? "All Apps & Games"
        : state.category;
    els.catalogHeading.textContent = modeLabel;
    els.resultsMeta.textContent = `Showing ${list.length} of ${games.length} verified apps & APKs`;

    if (list.length === 0) {
      els.gamesGrid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.gamesGrid.innerHTML = list
      .map(
        (g) => `
        <article class="game-card" data-slug="${esc(g.slug)}">
          <div class="card-head">
            <div class="icon-frame">
              <img class="card-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
            </div>
            <div class="card-badges">
              <span class="apk-pill">${esc(apkSizeLabel(g))}</span>
              <span class="rating-pill">${SVG_ICONS.star}<span>${g.rating}</span></span>
            </div>
          </div>
          <div class="card-body">
            <h3 class="card-title" title="${esc(g.title)}">${esc(g.title)}</h3>
            <div class="card-cat">${esc(g.category)} &middot; ${esc(apkSizeLabel(g))}</div>
          </div>
          <div class="card-actions">
            <button class="btn btn-surface" data-action="play" data-slug="${esc(g.slug)}">${SVG_ICONS.play}<span>Play</span></button>
            <a class="btn btn-primary" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">${SVG_ICONS.download}<span>APK</span></a>
          </div>
        </article>
      `
      )
      .join("");
  }

  function openDetail(slug) {
    const game = games.find((g) => g.slug === slug);
    if (!game) return;
    state.activeGame = game;

    els.modalIcon.src = game.icon;
    els.modalIcon.alt = game.title;
    els.modalTitle.textContent = game.title;
    els.modalCategory.textContent = game.category;
    els.modalRating.textContent = `${game.rating} ★`;
    els.modalReviews.textContent = formatReviews(game.reviews);
    els.modalApkSize.textContent = apkSizeLabel(game);
    els.modalDownloadBtn.href = resolveApkUrl(game);
    els.modalDownloadBtn.setAttribute("download", game.apkFile);
    els.modalOpenTabBtn.href = game.playUrl;
    els.modalDesc.textContent = game.description;
    els.modalPkg.textContent = game.packageName;
    els.modalVersion.textContent = game.version || "1.0.0";
    els.modalApkFile.textContent = game.apkFile;
    els.modalFiles.textContent = `${game.fileCount} file${game.fileCount === 1 ? "" : "s"} (${game.sizeText})`;

    const similar = games
      .filter((x) => x.slug !== game.slug && x.category === game.category)
      .slice(0, 4);
    els.similarRow.innerHTML = similar
      .map(
        (s) => `
        <div class="similar-card" data-slug="${esc(s.slug)}">
          <img src="${esc(s.icon)}" alt="${esc(s.title)}" loading="lazy" />
          <span>${esc(s.title)}</span>
        </div>
      `
      )
      .join("");

    els.detailModal.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDetail() {
    els.detailModal.hidden = true;
    if (els.playerOverlay.hidden) {
      document.body.style.overflow = "";
    }
  }

  function openPlayer(slug) {
    const game = games.find((g) => g.slug === slug);
    if (!game) return;
    closeDetail();

    els.playerIcon.src = game.icon;
    els.playerTitle.textContent = game.title;
    els.playerCategory.textContent = `${game.category} · ${apkSizeLabel(game)} APK`;
    els.playerApkBtn.href = resolveApkUrl(game);
    els.playerApkBtn.setAttribute("download", game.apkFile);
    els.playerExternalBtn.href = game.playUrl;
    els.playerFrame.src = game.playUrl;
    els.playerOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closePlayer() {
    els.playerFrame.src = "about:blank";
    els.playerOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  function launchRandomGame() {
    if (!games.length) return;
    const pick = games[Math.floor(Math.random() * games.length)];
    openDetail(pick.slug);
  }

  function switchTab(tab) {
    els.navTabs.forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    state.tab = tab;
    renderCharts();
    renderGrid();
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop='true']")) return;

      const spotDot = e.target.closest("[data-spot]");
      if (spotDot) {
        e.stopPropagation();
        state.spotlightIdx = Number(spotDot.dataset.spot) || 0;
        renderSpotlight();
        startSpotlightRotation();
        return;
      }

      const playBtn = e.target.closest("[data-action='play']");
      if (playBtn) {
        e.stopPropagation();
        openPlayer(playBtn.dataset.slug);
        return;
      }

      const card = e.target.closest("[data-slug]");
      if (card) {
        openDetail(card.dataset.slug);
      }
    });

    els.categoryChips.addEventListener("click", (e) => {
      const chip = e.target.closest(".chip");
      if (!chip) return;
      state.category = chip.dataset.cat;
      renderCategories();
      renderGrid();
    });

    els.navTabs.forEach((btn) => {
      btn.addEventListener("click", () => {
        switchTab(btn.dataset.tab);
        if (state.tab === "charts") {
          els.chartsSection.scrollIntoView({ behavior: "smooth" });
        } else if (state.tab === "apks") {
          document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });

    els.bentoVaultCard.addEventListener("click", () => {
      switchTab("apks");
      document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
    });

    els.bentoSurpriseCard.addEventListener("click", launchRandomGame);
    els.randomGameBtn.addEventListener("click", launchRandomGame);

    els.bentoEditorCard.addEventListener("click", () => {
      els.sortSelect.value = "rating";
      state.sort = "rating";
      switchTab("all");
      document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
    });

    els.viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        els.viewBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.view = btn.dataset.view;
        renderGrid();
      });
    });

    els.viewAllChartsBtn.addEventListener("click", () => {
      state.chartsExpanded = !state.chartsExpanded;
      renderCharts();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderGrid();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      const hasQuery = Boolean(state.search);
      els.searchClear.hidden = !hasQuery;
      els.searchKbd.hidden = hasQuery;
      renderGrid();
    });

    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchKbd.hidden = false;
      renderGrid();
      els.searchInput.focus();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "All";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchKbd.hidden = false;
      renderCategories();
      renderGrid();
    });

    els.heroPrev.addEventListener("click", () => {
      els.heroTrack.scrollBy({ left: -360, behavior: "smooth" });
    });
    els.heroNext.addEventListener("click", () => {
      els.heroTrack.scrollBy({ left: 360, behavior: "smooth" });
    });

    els.modalClose.addEventListener("click", closeDetail);
    els.detailModal.addEventListener("click", (e) => {
      if (e.target === els.detailModal) closeDetail();
    });
    els.modalPlayBtn.addEventListener("click", () => {
      if (state.activeGame) openPlayer(state.activeGame.slug);
    });

    els.playerCloseBtn.addEventListener("click", closePlayer);
    els.playerReloadBtn.addEventListener("click", () => {
      if (els.playerFrame.src && els.playerFrame.src !== "about:blank") {
        els.playerFrame.src = els.playerFrame.src;
      }
    });
    els.playerFullscreenBtn.addEventListener("click", () => {
      if (document.fullscreenElement) {
        document.exitFullscreen();
      } else if (els.playerStage.requestFullscreen) {
        els.playerStage.requestFullscreen();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (
        e.key === "/" &&
        document.activeElement !== els.searchInput &&
        els.detailModal.hidden &&
        els.playerOverlay.hidden
      ) {
        e.preventDefault();
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (!els.playerOverlay.hidden) {
          closePlayer();
        } else if (!els.detailModal.hidden) {
          closeDetail();
        }
      }
    });
  }

  function init() {
    initTheme();
    const apkReady = games.filter((g) => g.apkBuilt !== false).length;
    const totalBytes = games.reduce((sum, g) => sum + (g.apkSizeBytes || g.sizeBytes || 0), 0);
    const totalGb = (totalBytes / (1024 * 1024 * 1024)).toFixed(2) + " GB";

    els.statsText.textContent = `${games.length} Apps · ${apkReady} APKs`;
    els.bentoTotalCount.textContent = String(games.length);
    els.bentoTotalSize.textContent = totalGb;
    els.footerCount.textContent = String(games.length);

    renderSpotlight();
    startSpotlightRotation();
    renderHero();
    renderCharts();
    renderCategories();
    renderGrid();
    bindEvents();
  }

  init();
})();
