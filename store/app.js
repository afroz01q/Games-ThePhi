(function () {
  "use strict";

  const PAGE_SIZE = 40;
  const SPOTLIGHT_SLUGS = ["minecraft-1.12", "level-devil", "subway-surfers", "drift-hunters"];

  const CATEGORY_TILES = [
    { label: "Action", category: "Arcade & Action", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3" stroke-linecap="round"/></svg>` },
    { label: "Adventure", category: "Platformer & Parkour", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 19l6.5-10 4.5 6 3-4 4 8H3z" stroke-linejoin="round"/></svg>` },
    { label: "Racing", category: "Racing & Driving", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 17H3v-4l2-5h11l4 5v4h-2m-4 0H9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>` },
    { label: "Puzzle", category: "Puzzle & Logic", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 4a2 2 0 1 1 4 0h2v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 1 0-4V4h10z"/></svg>` },
    { label: "Arcade", category: "Retro & Emulators", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="3" width="12" height="18" rx="2"/><rect x="8.5" y="6" width="7" height="5" rx="1"/><path d="M9 15h2m3 0h1" stroke-linecap="round"/></svg>` },
    { label: "Sports", category: "Sports", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3 12h18"/></svg>` },
    { label: "Strategy", category: "Strategy & Defense", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>` },
    { label: "RPG", category: "Multiplayer & .io", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>` },
    { label: "Simulation", category: "Simulation & Sandbox", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V21M9.8 10.7L4.5 7.5M14.2 10.7l5.3-3.2"/></svg>` },
    { label: "More", category: "All", icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>` },
  ];

  const ICONS = {
    play: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bookmark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" stroke-linejoin="round"/></svg>`,
    bookmarkFilled: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>`,
  };

  function readLocal(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key) || "null");
      return v ?? fallback;
    } catch {
      return fallback;
    }
  }

  function writeLocal(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  const state = {
    games: Array.isArray(window.PLAYSTORE_GAMES) ? window.PLAYSTORE_GAMES : [],
    backendAvailable: false,
    user: null,
    nav: "home",
    category: "All",
    platform: "all",
    search: "",
    sort: "popular",
    visibleCount: PAGE_SIZE,
    heroIdx: 0,
    libTab: "saved",
    saved: new Set(readLocal("thephi_saved", [])),
    favourites: new Set(readLocal("thephi_favs", [])),
    playHistory: readLocal("thephi_plays", []),
    downloadHistory: readLocal("thephi_downloads", []),
    userRatings: {},
    activeDownloads: [],
    detailSlug: null,
    playingSlug: null,
    authMode: "login",
  };

  let heroTimer = null;
  let playerTimeout = null;

  const els = {
    homeSections: document.getElementById("homeSections"),
    gameDetailView: document.getElementById("gameDetailView"),
    libraryView: document.getElementById("libraryView"),
    downloadsView: document.getElementById("downloadsView"),
    communityView: document.getElementById("communityView"),
    settingsView: document.getElementById("settingsView"),
    adminView: document.getElementById("adminView"),
    catalogSection: document.getElementById("catalogSection"),
    catalogTitle: document.getElementById("catalogTitle"),
    catalogMeta: document.getElementById("catalogMeta"),
    filterPills: document.getElementById("filterPills"),
    catalogGrid: document.getElementById("catalogGrid"),
    loadMoreWrap: document.getElementById("loadMoreWrap"),
    loadMoreBtn: document.getElementById("loadMoreBtn"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    platformFilter: document.getElementById("platformFilter"),
    sortSelect: document.getElementById("sortSelect"),
    searchWrap: document.getElementById("searchWrap"),
    searchInput: document.getElementById("searchInput"),
    searchClear: document.getElementById("searchClear"),
    searchSuggestions: document.getElementById("searchSuggestions"),
    mobileSearchBtn: document.getElementById("mobileSearchBtn"),
    themeToggle: document.getElementById("themeToggle"),
    notifBtn: document.getElementById("notifBtn"),
    notifBadge: document.getElementById("notifBadge"),
    notifMenu: document.getElementById("notifMenu"),
    backendModeLabel: document.getElementById("backendModeLabel"),
    backendModeDesc: document.getElementById("backendModeDesc"),
    profileBtn: document.getElementById("profileBtn"),
    profileAvatar: document.getElementById("profileAvatar"),
    profileName: document.getElementById("profileName"),
    profileMenu: document.getElementById("profileMenu"),
    profileMenuTitle: document.getElementById("profileMenuTitle"),
    openAuthMenuBtn: document.getElementById("openAuthMenuBtn"),
    logoutMenuBtn: document.getElementById("logoutMenuBtn"),
    menuAdminBtn: document.getElementById("menuAdminBtn"),
    sidebarAdminBtn: document.getElementById("sidebarAdminBtn"),
    sidebarCatalogCount: document.getElementById("sidebarCatalogCount"),
    libraryCountInline: document.getElementById("libraryCountInline"),
    qaAllSub: document.getElementById("qaAllSub"),
    // Hero
    heroHeadline: document.getElementById("heroHeadline"),
    heroCopy: document.getElementById("heroCopy"),
    heroPlayBtn: document.getElementById("heroPlayBtn"),
    heroDetailsBtn: document.getElementById("heroDetailsBtn"),
    heroApkBtn: document.getElementById("heroApkBtn"),
    heroDots: document.getElementById("heroDots"),
    categoryTiles: document.getElementById("categoryTiles"),
    continuePlayingSection: document.getElementById("continuePlayingSection"),
    continuePlayingGrid: document.getElementById("continuePlayingGrid"),
    featuredGrid: document.getElementById("featuredGrid"),
    bentoMidHeading: document.getElementById("bentoMidHeading"),
    topDownloadsGrid: document.getElementById("topDownloadsGrid"),
    startPlayingBtn: document.getElementById("startPlayingBtn"),
    playOrbBtn: document.getElementById("playOrbBtn"),
    exploreMoreBtn: document.getElementById("exploreMoreBtn"),
    // Detail page
    detailBackBtn: document.getElementById("detailBackBtn"),
    detailBreadcrumb: document.getElementById("detailBreadcrumb"),
    detailHeroBg: document.getElementById("detailHeroBg"),
    detailIcon: document.getElementById("detailIcon"),
    detailCategory: document.getElementById("detailCategory"),
    detailPlatform: document.getElementById("detailPlatform"),
    detailTitle: document.getElementById("detailTitle"),
    detailDesc: document.getElementById("detailDesc"),
    detailRatingText: document.getElementById("detailRatingText"),
    detailRateStars: document.getElementById("detailRateStars"),
    detailPlayBtn: document.getElementById("detailPlayBtn"),
    detailDownloadBtn: document.getElementById("detailDownloadBtn"),
    detailDownloadLabel: document.getElementById("detailDownloadLabel"),
    detailSaveBtn: document.getElementById("detailSaveBtn"),
    detailFavBtn: document.getElementById("detailFavBtn"),
    detailControls: document.getElementById("detailControls"),
    detailPkg: document.getElementById("detailPkg"),
    detailVersion: document.getElementById("detailVersion"),
    detailWebSize: document.getElementById("detailWebSize"),
    detailApkSize: document.getElementById("detailApkSize"),
    detailRelatedGrid: document.getElementById("detailRelatedGrid"),
    // Library & Downloads
    libraryTabs: document.getElementById("libraryTabs"),
    libraryGrid: document.getElementById("libraryGrid"),
    libraryEmpty: document.getElementById("libraryEmpty"),
    activeDownloadsList: document.getElementById("activeDownloadsList"),
    dlSourceTag: document.getElementById("dlSourceTag"),
    // Settings & Auth
    settingsAuthGuest: document.getElementById("settingsAuthGuest"),
    settingsAuthHint: document.getElementById("settingsAuthHint"),
    settingsSignInBtn: document.getElementById("settingsSignInBtn"),
    settingsProfileForm: document.getElementById("settingsProfileForm"),
    settingsUsername: document.getElementById("settingsUsername"),
    settingsEmail: document.getElementById("settingsEmail"),
    settingsNewPassword: document.getElementById("settingsNewPassword"),
    settingsLogoutBtn: document.getElementById("settingsLogoutBtn"),
    settingsProfileMsg: document.getElementById("settingsProfileMsg"),
    settingsThemeBtn: document.getElementById("settingsThemeBtn"),
    clearLibraryBtn: document.getElementById("clearLibraryBtn"),
    // Auth modal
    authModal: document.getElementById("authModal"),
    authClose: document.getElementById("authClose"),
    authTitle: document.getElementById("authTitle"),
    authSubtitle: document.getElementById("authSubtitle"),
    authTabs: document.getElementById("authTabs"),
    authForm: document.getElementById("authForm"),
    authUsernameRow: document.getElementById("authUsernameRow"),
    authUsername: document.getElementById("authUsername"),
    authEmailRow: document.getElementById("authEmailRow"),
    authIdentifier: document.getElementById("authIdentifier"),
    authPasswordRow: document.getElementById("authPasswordRow"),
    authPassword: document.getElementById("authPassword"),
    authResetCodeRow: document.getElementById("authResetCodeRow"),
    authResetCode: document.getElementById("authResetCode"),
    authSubmitBtn: document.getElementById("authSubmitBtn"),
    authMsg: document.getElementById("authMsg"),
    // Admin
    adminRefreshBtn: document.getElementById("adminRefreshBtn"),
    adminStatsGrid: document.getElementById("adminStatsGrid"),
    adminAddGameForm: document.getElementById("adminAddGameForm"),
    admAddMsg: document.getElementById("admAddMsg"),
    adminGamesTable: document.getElementById("adminGamesTable"),
    adminUsersTable: document.getElementById("adminUsersTable"),
    // Player
    playerOverlay: document.getElementById("playerOverlay"),
    playerIcon: document.getElementById("playerIcon"),
    playerTitle: document.getElementById("playerTitle"),
    playerCategory: document.getElementById("playerCategory"),
    playerDownloadBtn: document.getElementById("playerDownloadBtn"),
    playerReloadBtn: document.getElementById("playerReloadBtn"),
    playerFullscreenBtn: document.getElementById("playerFullscreenBtn"),
    playerExternalBtn: document.getElementById("playerExternalBtn"),
    playerCloseBtn: document.getElementById("playerCloseBtn"),
    playerStage: document.getElementById("playerStage"),
    playerLoading: document.getElementById("playerLoading"),
    playerErrorBanner: document.getElementById("playerErrorBanner"),
    playerFallbackTab: document.getElementById("playerFallbackTab"),
    playerFallbackApk: document.getElementById("playerFallbackApk"),
    playerFrame: document.getElementById("playerFrame"),
    // Toast
    dlToast: document.getElementById("dlToast"),
    dlToastTitle: document.getElementById("dlToastTitle"),
    dlToastClose: document.getElementById("dlToastClose"),
    dlToastFill: document.getElementById("dlToastFill"),
    dlToastMeta: document.getElementById("dlToastMeta"),
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function apkSize(g) {
    return g.apkSizeText || g.sizeText || "Package";
  }

  function isRemoteHost() {
    const h = window.location.hostname || "";
    return Boolean(h && h !== "127.0.0.1" && h !== "localhost");
  }

  function resolveApkUrl(g) {
    if (!g.apkUrl) return "";
    if (isRemoteHost()) {
      if (window.location.hostname.endsWith(".github.io")) {
        const owner = window.location.hostname.split(".")[0];
        const parts = window.location.pathname.split("/").filter(Boolean);
        const repo = parts.length > 0 ? parts[0] : `${owner}.github.io`;
        return `https://github.com/${owner}/${repo}/releases/download/v1.0.0/${encodeURIComponent(g.apkFile)}`;
      }
      return `https://github.com/afroz01q/Games-ThePhi/releases/download/v1.0.0/${encodeURIComponent(g.apkFile)}`;
    }
    return g.apkUrl;
  }

  function getBySlug(slug) {
    return state.games.find((g) => g.slug === slug) || null;
  }

  async function apiFetch(url, options = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
      ...options,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const fr = new FileReader();
      fr.onload = () => resolve(fr.result);
      fr.onerror = () => reject(fr.error);
      fr.readAsDataURL(file);
    });
  }

  function initTheme() {
    const saved = localStorage.getItem("thephi_theme") || "dark";
    document.documentElement.setAttribute("data-theme", saved);
  }

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("thephi_theme", next);
  }

  function syncAuthUI() {
    const u = state.user;
    if (u) {
      els.profileAvatar.textContent = u.username.slice(0, 1).toUpperCase();
      els.profileName.textContent = u.username;
      els.profileMenuTitle.textContent = `${u.username} (${u.role})`;
      els.openAuthMenuBtn.hidden = true;
      els.logoutMenuBtn.hidden = false;
      els.sidebarAdminBtn.hidden = u.role !== "admin";
      els.menuAdminBtn.hidden = u.role !== "admin";
      els.settingsAuthGuest.hidden = true;
      els.settingsProfileForm.hidden = false;
      els.settingsUsername.value = u.username;
      els.settingsEmail.value = u.email;
    } else {
      els.profileAvatar.textContent = "G";
      els.profileName.textContent = state.backendAvailable ? "Sign In" : "Guest";
      els.profileMenuTitle.textContent = state.backendAvailable ? "Guest Account" : "Static Browser Mode";
      els.openAuthMenuBtn.hidden = !state.backendAvailable;
      els.logoutMenuBtn.hidden = true;
      els.sidebarAdminBtn.hidden = true;
      els.menuAdminBtn.hidden = true;
      els.settingsAuthGuest.hidden = false;
      els.settingsProfileForm.hidden = true;
      els.settingsSignInBtn.hidden = !state.backendAvailable;
      els.settingsAuthHint.innerHTML = state.backendAvailable
        ? "Sign in or register an account to sync your library, favourites, ratings, and history in SQLite."
        : "Hosted statically on GitHub Pages: your library and history are saved in your browser. Run <code>python serve.py 8080</code> locally for multi-user SQLite accounts &amp; Admin uploads.";
    }
    els.backendModeLabel.textContent = state.backendAvailable ? "SQLite Backend Connected" : "Static Hosting Mode";
    els.backendModeDesc.textContent = state.backendAvailable
      ? "Accounts, library sync, play/download stats & admin active."
      : "Playing & downloading live; library saved locally in browser.";
    els.libraryCountInline.textContent = String(state.saved.size);
    els.dlSourceTag.textContent = isRemoteHost() ? "Source: GitHub Releases v1.0.0" : "Source: Local APK Vault";
  }

  async function detectBackendAndSync() {
    try {
      await apiFetch("/api/health");
      state.backendAvailable = true;
      const gRes = await apiFetch("/api/games");
      if (Array.isArray(gRes.games) && gRes.games.length) {
        state.games = gRes.games;
      }
      const me = await apiFetch("/api/auth/me");
      state.user = me.user || null;
      if (state.user) {
        await syncUserLibraryFromServer();
      }
    } catch {
      state.backendAvailable = false;
    }
    syncAuthUI();
    renderAll();
  }

  async function syncUserLibraryFromServer() {
    if (!state.backendAvailable || !state.user) return;
    const data = await apiFetch("/api/library");
    state.saved = new Set(data.library.filter((r) => r.is_saved).map((r) => r.slug));
    state.favourites = new Set(data.library.filter((r) => r.is_favourite).map((r) => r.slug));
    state.playHistory = data.playHistory.map((p) => ({ slug: p.slug, at: p.played_at * 1000 }));
    state.downloadHistory = data.downloadHistory.map((d) => ({ slug: d.slug, type: d.package_type, at: d.downloaded_at * 1000 }));
    state.userRatings = data.ratings || {};
  }

  function renderHero() {
    const featured = state.games.filter((g) => g.isFeatured);
    const list = (featured.length ? featured : SPOTLIGHT_SLUGS.map(getBySlug).filter(Boolean)).slice(0, 4);
    if (!list.length) return;
    const active = list[state.heroIdx % list.length];
    els.heroPlayBtn.dataset.slug = active.slug;
    els.heroDetailsBtn.dataset.slug = active.slug;
    els.heroApkBtn.href = resolveApkUrl(active) || "#";
    els.heroApkBtn.dataset.dlSlug = active.slug;
    els.heroCopy.textContent = `Spotlight: ${active.title} (${active.category} · ${apkSize(active)}). Play in browser or download the signed Android APK.`;
    els.heroDots.innerHTML = list
      .map((g, i) => `<button class="hero-dot ${i === state.heroIdx % list.length ? "active" : ""}" data-hero-dot="${i}" aria-label="${esc(g.title)}"></button>`)
      .join("");
  }

  function startHeroCycle() {
    if (heroTimer) clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      if (state.nav === "home" && els.playerOverlay.hidden) {
        state.heroIdx = (state.heroIdx + 1) % 4;
        renderHero();
      }
    }, 6500);
  }

  function renderCategoryTiles() {
    els.categoryTiles.innerHTML = CATEGORY_TILES.map(
      (t) => `
        <button class="cat-tile ${state.category === t.category && state.nav !== "home" ? "active" : ""}" data-tile-cat="${esc(t.category)}">
          ${t.icon}
          <span>${esc(t.label)}</span>
        </button>
      `
    ).join("");
  }

  function cardMarkup(g, badgeText = "") {
    const saved = state.saved.has(g.slug);
    const ratingHtml = g.rating ? `<span>${g.rating} ★</span>` : `<span>${esc(g.sizeText)}</span>`;
    const playBtn = g.browserPlayable !== false
      ? `<button class="card-btn-play" data-action="play" data-slug="${esc(g.slug)}">${ICONS.play}<span>Play</span></button>`
      : `<button class="card-btn-play" data-detail-slug="${esc(g.slug)}">Details</button>`;
    const dlBtn = g.downloadable !== false && g.apkUrl
      ? `<button class="card-btn-dl" data-action="download" data-slug="${esc(g.slug)}">${ICONS.download}<span>APK</span></button>`
      : `<button class="card-btn-dl" data-detail-slug="${esc(g.slug)}">Info</button>`;

    return `
      <article class="game-card" data-detail-slug="${esc(g.slug)}">
        <div class="game-art">
          <img class="game-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
          <img class="game-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
          <span class="apk-size-chip">${esc(badgeText || apkSize(g))}</span>
          <button class="bookmark-btn ${saved ? "saved" : ""}" data-bookmark="${esc(g.slug)}" title="Save to My Library" aria-label="Save to My Library">
            ${saved ? ICONS.bookmarkFilled : ICONS.bookmark}
          </button>
        </div>
        <div class="game-body">
          <h3 class="game-title" title="${esc(g.title)}">${esc(g.title)}</h3>
          <div class="game-sub">
            <span>${esc(g.category)}</span>
            ${ratingHtml}
          </div>
          <div class="feat-actions">
            ${playBtn}
            ${dlBtn}
          </div>
        </div>
      </article>
    `;
  }

  function renderFeaturedAndContinue() {
    // Continue Playing (only shown when actual history exists)
    const uniqueRecent = [];
    const seen = new Set();
    for (const item of state.playHistory) {
      if (!seen.has(item.slug)) {
        const g = getBySlug(item.slug);
        if (g) {
          uniqueRecent.push(g);
          seen.add(item.slug);
        }
      }
      if (uniqueRecent.length >= 5) break;
    }
    els.continuePlayingSection.hidden = uniqueRecent.length === 0;
    els.continuePlayingGrid.innerHTML = uniqueRecent.map((g) => cardMarkup(g, "Recent")).join("");

    // Featured Games
    const feat = state.games.filter((g) => g.isFeatured).slice(0, 5);
    const list = feat.length ? feat : state.games.slice(0, 5);
    els.featuredGrid.innerHTML = list
      .map(
        (g) => `
        <article class="feat-card" data-detail-slug="${esc(g.slug)}">
          <div class="feat-art">
            <img class="feat-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
            <img class="feat-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
            <span class="feat-tag tag-popular">Featured</span>
          </div>
          <div class="feat-body">
            <h3 class="feat-title" title="${esc(g.title)}">${esc(g.title)}</h3>
            <div class="feat-sub">${esc(g.category)} &middot; ${esc(apkSize(g))}</div>
            <div class="feat-actions">
              <button class="card-btn-play" data-action="play" data-slug="${esc(g.slug)}">${ICONS.play}<span>Play Now</span></button>
              <button class="card-btn-dl" data-action="download" data-slug="${esc(g.slug)}">${ICONS.download}<span>Download</span></button>
            </div>
          </div>
        </article>
      `
      )
      .join("");

    // Bottom Top Downloads / Recommended (strictly real stats/sizes)
    const hasDownloads = state.games.some((g) => (g.downloadCount || 0) > 0);
    els.bentoMidHeading.textContent = hasDownloads ? "Top Downloads" : "Recommended Packages";
    const ranked = [...state.games]
      .sort((a, b) => (b.downloadCount || 0) - (a.downloadCount || 0) || (b.playCount || 0) - (a.playCount || 0))
      .slice(0, 5);

    els.topDownloadsGrid.innerHTML = ranked
      .map(
        (g) => `
        <article class="td-card" data-detail-slug="${esc(g.slug)}">
          <div class="td-art">
            <img class="td-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
            <img class="td-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
          </div>
          <div class="td-meta">
            <strong title="${esc(g.title)}">${esc(g.title)}</strong>
            <span>${g.downloadCount > 0 ? `${g.downloadCount} downloads` : esc(apkSize(g))}</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderFilterPills() {
    const counts = new Map();
    for (const g of state.games) counts.set(g.category, (counts.get(g.category) || 0) + 1);
    const cats = ["All", ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c)];
    els.filterPills.innerHTML = cats
      .map((cat) => {
        const cnt = cat === "All" ? state.games.length : counts.get(cat);
        return `<button class="fpill ${state.category === cat ? "active" : ""}" data-filter-cat="${esc(cat)}">${esc(cat)} (${cnt})</button>`;
      })
      .join("");
  }

  function getFilteredGames() {
    const q = state.search.trim().toLowerCase();
    let list = state.games.filter((g) => {
      if (state.category !== "All" && g.category !== state.category) return false;
      if (state.platform === "browser" && g.browserPlayable === false) return false;
      if (state.platform === "downloadable" && (g.downloadable === false || !g.apkUrl)) return false;
      if (state.nav === "webplay" && g.browserPlayable === false) return false;
      if (state.nav === "downloads" && (g.downloadable === false || !g.apkUrl)) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        (g.description || "").toLowerCase().includes(q)
      );
    });

    const sortMode = state.nav === "leaderboard" ? "popular" : state.sort;
    if (sortMode === "popular") {
      list.sort(
        (a, b) =>
          (b.playCount || 0) + (b.downloadCount || 0) - ((a.playCount || 0) + (a.downloadCount || 0)) ||
          (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0) ||
          a.title.localeCompare(b.title)
      );
    } else if (sortMode === "newest") {
      list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } else if (sortMode === "rating") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.ratingCount || 0) - (a.ratingCount || 0));
    } else if (sortMode === "az") {
      list.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortMode === "size-asc") {
      list.sort((a, b) => (a.apkSizeBytes || a.sizeBytes) - (b.apkSizeBytes || b.sizeBytes));
    } else if (sortMode === "size-desc") {
      list.sort((a, b) => (b.apkSizeBytes || b.sizeBytes) - (a.apkSizeBytes || a.sizeBytes));
    }
    return list;
  }

  function renderCatalog() {
    const list = getFilteredGames();
    const titles = {
      home: "All Games & APKs",
      all: "All Games Library",
      webplay: "Web Play — Browser Games",
      downloads: "Downloadable Android APKs",
      leaderboard: "Leaderboard & Most Active",
    };
    els.catalogTitle.textContent =
      state.category !== "All" ? state.category : titles[state.nav] || "All Games & APKs";
    els.catalogMeta.textContent = `Showing ${Math.min(state.visibleCount, list.length)} of ${list.length} matching games`;
    els.sidebarCatalogCount.textContent = `${state.games.length} Games · ${state.games.filter((g) => g.downloadable !== false).length} APKs`;
    els.qaAllSub.textContent = `Browse ${state.games.length} titles`;

    if (!list.length) {
      els.catalogGrid.innerHTML = "";
      els.emptyState.hidden = false;
      els.loadMoreWrap.hidden = true;
      return;
    }

    els.emptyState.hidden = true;
    const slice = list.slice(0, state.visibleCount);
    els.catalogGrid.innerHTML = slice.map((g) => cardMarkup(g)).join("");
    els.loadMoreWrap.hidden = slice.length >= list.length;
  }

  function renderLibrary() {
    let items = [];
    if (state.libTab === "saved") {
      items = [...state.saved].map(getBySlug).filter(Boolean);
    } else if (state.libTab === "favourites") {
      items = [...state.favourites].map(getBySlug).filter(Boolean);
    } else if (state.libTab === "recent") {
      const seen = new Set();
      for (const p of state.playHistory) {
        if (!seen.has(p.slug)) {
          const g = getBySlug(p.slug);
          if (g) {
            items.push(g);
            seen.add(p.slug);
          }
        }
      }
    } else if (state.libTab === "downloads") {
      const seen = new Set();
      for (const d of state.downloadHistory) {
        if (!seen.has(d.slug)) {
          const g = getBySlug(d.slug);
          if (g) {
            items.push(g);
            seen.add(d.slug);
          }
        }
      }
    }

    els.libraryEmpty.hidden = items.length > 0;
    els.libraryGrid.innerHTML = items.map((g) => cardMarkup(g)).join("");
  }

  function renderDownloadsView() {
    const rows = [];
    for (const d of state.activeDownloads) {
      rows.push(`
        <div class="dl-row">
          <div><strong>${esc(d.title)}</strong><div class="catalog-subtitle" style="margin:0">${esc(d.status)}</div></div>
          <span>${d.progress}%</span>
        </div>
      `);
    }
    for (const h of state.downloadHistory.slice(0, 15)) {
      const g = getBySlug(h.slug);
      if (!g) continue;
      rows.push(`
        <div class="dl-row">
          <div><strong>${esc(g.title)}</strong> <span class="modal-tag">${esc(apkSize(g))}</span></div>
          <button class="btn-cta-glass btn-sm" data-action="download" data-slug="${esc(g.slug)}">Download Again</button>
        </div>
      `);
    }
    els.activeDownloadsList.innerHTML =
      rows.join("") || `<p class="catalog-subtitle" style="margin:0">No downloads started yet. Click Download APK on any game below.</p>`;
  }

  function renderDetailPage(slug) {
    const g = getBySlug(slug);
    if (!g) {
      navigateTo("all");
      return;
    }
    state.detailSlug = slug;

    els.detailBreadcrumb.textContent = `${g.category} / ${g.title}`;
    els.detailHeroBg.style.backgroundImage = `url("${g.icon}")`;
    els.detailIcon.src = g.icon;
    els.detailIcon.alt = g.title;
    els.detailCategory.textContent = g.category;
    els.detailPlatform.textContent = g.platform || "Web Browser · Android 7.0+ APK";
    els.detailTitle.textContent = g.title;
    els.detailDesc.textContent = g.description;
    els.detailControls.textContent = g.controls || "Mouse, Touch, Arrow Keys / WASD.";
    els.detailPkg.textContent = g.packageName;
    els.detailVersion.textContent = g.version || "1.0.0";
    els.detailWebSize.textContent = `${g.fileCount} files (${g.sizeText})`;
    els.detailApkSize.textContent = apkSize(g);

    els.detailPlayBtn.hidden = g.browserPlayable === false;
    els.detailDownloadBtn.hidden = g.downloadable === false || !g.apkUrl;
    els.detailDownloadLabel.textContent = `Download APK (${apkSize(g)})`;
    els.detailSaveBtn.textContent = state.saved.has(g.slug) ? "Saved in Library" : "Save to Library";
    els.detailFavBtn.textContent = state.favourites.has(g.slug) ? "Favourited" : "Add to Favourites";

    if (g.rating) {
      els.detailRatingText.textContent = `${g.rating} ★ (${g.ratingCount} rating${g.ratingCount === 1 ? "" : "s"})`;
    } else {
      els.detailRatingText.textContent = state.backendAvailable && state.user ? "No ratings yet — rate below:" : "Unrated";
    }
    const myRate = state.userRatings[g.slug] || 0;
    els.detailRateStars.querySelectorAll("button").forEach((b) => {
      b.classList.toggle("active", Number(b.dataset.rate) <= myRate);
    });

    const related = state.games.filter((x) => x.slug !== g.slug && x.category === g.category).slice(0, 5);
    els.detailRelatedGrid.innerHTML = related.map((r) => cardMarkup(r)).join("");
  }

  function updateViewVisibility() {
    const isSearching = state.search.trim().length > 0;
    const isDetail = state.nav === "detail";
    const showHome = state.nav === "home" && !isSearching && state.category === "All" && state.platform === "all";

    els.homeSections.hidden = !showHome;
    els.gameDetailView.hidden = !isDetail;
    els.libraryView.hidden = state.nav !== "library";
    els.downloadsView.hidden = state.nav !== "downloads";
    els.communityView.hidden = state.nav !== "community";
    els.settingsView.hidden = state.nav !== "settings";
    els.adminView.hidden = state.nav !== "admin";
    els.catalogSection.hidden = isDetail || state.nav === "library" || state.nav === "community" || state.nav === "settings" || state.nav === "admin";

    document.querySelectorAll("[data-nav]").forEach((el) => {
      if (el.classList.contains("side-link") || el.classList.contains("mb-item")) {
        el.classList.toggle("active", el.dataset.nav === state.nav);
      }
    });
  }

  function navigateTo(nav, slug = null, updateHash = true) {
    state.nav = nav;
    state.visibleCount = PAGE_SIZE;
    if (nav === "detail" && slug) {
      renderDetailPage(slug);
      if (updateHash) window.location.hash = `#/game/${encodeURIComponent(slug)}`;
    } else if (updateHash) {
      window.location.hash = nav === "home" ? "#/" : `#/${nav}`;
    }

    if (nav === "library") renderLibrary();
    if (nav === "downloads") renderDownloadsView();
    if (nav === "admin") loadAdminOverview();
    updateViewVisibility();
    renderCategoryTiles();
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openPlayer(slug, updateHash = true) {
    const g = getBySlug(slug);
    if (!g) return;
    if (g.browserPlayable === false) {
      navigateTo("detail", slug);
      return;
    }

    state.playingSlug = slug;
    if (updateHash) window.location.hash = `#/play/${encodeURIComponent(slug)}`;

    els.playerIcon.src = g.icon;
    els.playerTitle.textContent = g.title;
    els.playerCategory.textContent = `${g.category} · ${apkSize(g)}`;
    els.playerExternalBtn.href = g.playUrl;
    els.playerFallbackTab.href = g.playUrl;
    els.playerLoading.hidden = false;
    els.playerErrorBanner.hidden = true;
    els.playerFrame.src = g.playUrl;
    els.playerOverlay.hidden = false;
    document.body.style.overflow = "hidden";

    clearTimeout(playerTimeout);
    playerTimeout = setTimeout(() => {
      els.playerLoading.hidden = true;
      els.playerErrorBanner.hidden = false;
    }, 9000);

    // Record real play history
    state.playHistory.unshift({ slug: g.slug, at: Date.now() });
    state.playHistory = state.playHistory.slice(0, 40);
    writeLocal("thephi_plays", state.playHistory);
    renderFeaturedAndContinue();

    if (state.backendAvailable) {
      apiFetch(`/api/play/${encodeURIComponent(g.slug)}`, { method: "POST", body: "{}" }).catch(() => {});
    }
  }

  function closePlayer() {
    clearTimeout(playerTimeout);
    state.playingSlug = null;
    els.playerFrame.src = "about:blank";
    els.playerOverlay.hidden = true;
    document.body.style.overflow = "";
    if (window.location.hash.startsWith("#/play/")) {
      window.location.hash = state.detailSlug ? `#/game/${encodeURIComponent(state.detailSlug)}` : "#/";
    }
  }

  async function startDownload(slug) {
    const g = getBySlug(slug);
    if (!g) return;
    const url = resolveApkUrl(g);
    if (!url) return;

    const dlItem = { title: g.apkFile, status: "Connecting...", progress: 0 };
    state.activeDownloads.unshift(dlItem);
    if (state.nav === "downloads") renderDownloadsView();

    els.dlToastTitle.textContent = `Downloading ${g.apkFile}`;
    els.dlToastFill.style.width = "10%";
    els.dlToastMeta.textContent = "Validating package...";
    els.dlToast.hidden = false;

    const recordSuccess = () => {
      state.downloadHistory.unshift({ slug: g.slug, type: "APK", at: Date.now() });
      state.downloadHistory = state.downloadHistory.slice(0, 40);
      writeLocal("thephi_downloads", state.downloadHistory);
      if (state.backendAvailable) {
        apiFetch(`/api/download/${encodeURIComponent(g.slug)}`, { method: "POST", body: JSON.stringify({ packageType: "APK" }) }).catch(() => {});
      }
      if (state.nav === "downloads") renderDownloadsView();
      if (state.nav === "library") renderLibrary();
    };

    try {
      if (url.startsWith("./") || url.startsWith("/")) {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const total = Number(resp.headers.get("Content-Length") || g.apkSizeBytes || 0);
        const reader = resp.body.getReader();
        const chunks = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          chunks.push(value);
          received += value.length;
          if (total > 0) {
            const pct = Math.min(100, Math.round((received / total) * 100));
            dlItem.progress = pct;
            dlItem.status = `${(received / 1048576).toFixed(1)} MB / ${(total / 1048576).toFixed(1)} MB`;
            els.dlToastFill.style.width = `${pct}%`;
            els.dlToastMeta.textContent = `${pct}% (${dlItem.status})`;
          }
        }
        const blob = new Blob(chunks, { type: "application/vnd.android.package-archive" });
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = g.apkFile;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 4000);
        dlItem.progress = 100;
        dlItem.status = "Completed";
        els.dlToastFill.style.width = "100%";
        els.dlToastMeta.textContent = "Download complete!";
        recordSuccess();
      } else {
        // Cross-origin GitHub Releases direct download
        const a = document.createElement("a");
        a.href = url;
        a.download = g.apkFile;
        a.rel = "noopener";
        document.body.appendChild(a);
        a.click();
        a.remove();
        dlItem.progress = 100;
        dlItem.status = "Started via GitHub Releases";
        els.dlToastFill.style.width = "100%";
        els.dlToastMeta.textContent = `Downloading ${apkSize(g)} from GitHub Releases...`;
        recordSuccess();
      }
    } catch (err) {
      dlItem.status = `Failed: ${err.message}`;
      els.dlToastMeta.textContent = `Download failed: ${err.message}`;
    }
  }

  async function toggleSaved(slug) {
    const next = !state.saved.has(slug);
    if (next) state.saved.add(slug);
    else state.saved.delete(slug);
    writeLocal("thephi_saved", [...state.saved]);

    if (state.backendAvailable && state.user) {
      await apiFetch("/api/library", { method: "POST", body: JSON.stringify({ slug, isSaved: next }) }).catch(() => {});
    }
    syncAuthUI();
    renderCatalog();
    if (state.nav === "detail" && state.detailSlug === slug) renderDetailPage(slug);
    if (state.nav === "library") renderLibrary();
  }

  async function toggleFavourite(slug) {
    const next = !state.favourites.has(slug);
    if (next) state.favourites.add(slug);
    else state.favourites.delete(slug);
    writeLocal("thephi_favs", [...state.favourites]);

    if (state.backendAvailable && state.user) {
      await apiFetch("/api/library", { method: "POST", body: JSON.stringify({ slug, isFavourite: next }) }).catch(() => {});
    }
    if (state.nav === "detail" && state.detailSlug === slug) renderDetailPage(slug);
    if (state.nav === "library") renderLibrary();
  }

  function openAuthModal(mode = "login") {
    state.authMode = mode;
    els.authMsg.textContent = "";
    els.authMsg.classList.remove("error");
    els.authTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.authMode === mode));

    els.authUsernameRow.hidden = mode !== "signup";
    els.authPasswordRow.hidden = mode === "forgot";
    els.authResetCodeRow.hidden = mode !== "reset";
    els.authSubmitBtn.textContent =
      mode === "login" ? "Sign In" : mode === "signup" ? "Create Account" : mode === "forgot" ? "Send Reset Code" : "Reset Password";
    els.authModal.hidden = false;
  }

  async function loadAdminOverview() {
    if (!state.backendAvailable || !state.user || state.user.role !== "admin") return;
    try {
      const data = await apiFetch("/api/admin/overview");
      const s = data.stats;
      els.adminStatsGrid.innerHTML = `
        <div class="stat-tile"><strong>${s.totalGames}</strong><span>Total Games</span></div>
        <div class="stat-tile"><strong>${s.visibleGames}</strong><span>Public Visible</span></div>
        <div class="stat-tile"><strong>${s.featuredGames}</strong><span>Featured</span></div>
        <div class="stat-tile"><strong>${s.totalPlays}</strong><span>Total Plays</span></div>
        <div class="stat-tile"><strong>${s.totalDownloads}</strong><span>Total Downloads</span></div>
        <div class="stat-tile"><strong>${s.totalUsers}</strong><span>Users</span></div>
      `;

      els.adminGamesTable.querySelector("tbody").innerHTML = data.games
        .slice(0, 60)
        .map(
          (g) => `
          <tr>
            <td><strong>${esc(g.title)}</strong><br><small>${esc(g.slug)}</small></td>
            <td>${esc(g.category)}</td>
            <td>${g.playCount}</td>
            <td>${g.downloadCount}</td>
            <td><button class="fpill ${g.isFeatured ? "active" : ""}" data-adm-toggle="featured" data-slug="${esc(g.slug)}" data-val="${g.isFeatured ? 0 : 1}">${g.isFeatured ? "Yes" : "No"}</button></td>
            <td><button class="fpill ${g.isVisible ? "active" : ""}" data-adm-toggle="visible" data-slug="${esc(g.slug)}" data-val="${g.isVisible ? 0 : 1}">${g.isVisible ? "Visible" : "Hidden"}</button></td>
            <td><button class="btn-exit btn-sm" data-adm-delete="${esc(g.slug)}">Delete</button></td>
          </tr>
        `
        )
        .join("");

      els.adminUsersTable.querySelector("tbody").innerHTML = data.users
        .map(
          (u) => `
          <tr>
            <td>${u.id}</td>
            <td>${esc(u.username)}</td>
            <td>${esc(u.email)}</td>
            <td>${esc(u.role)}</td>
            <td><button class="fpill" data-adm-role="${u.id}" data-next="${u.role === "admin" ? "user" : "admin"}">Make ${u.role === "admin" ? "User" : "Admin"}</button></td>
          </tr>
        `
        )
        .join("");
    } catch (e) {
      els.admAddMsg.textContent = e.message;
      els.admAddMsg.classList.add("error");
    }
  }

  function handleHashRoute() {
    const h = window.location.hash || "#/";
    if (h.startsWith("#/play/")) {
      const slug = decodeURIComponent(h.slice(7));
      openPlayer(slug, false);
      return;
    }
    if (h.startsWith("#/game/")) {
      const slug = decodeURIComponent(h.slice(7));
      navigateTo("detail", slug, false);
      return;
    }
    const page = h.replace(/^#\/?/, "").split("/")[0];
    if (["all", "webplay", "downloads", "library", "leaderboard", "community", "settings", "admin"].includes(page)) {
      navigateTo(page, null, false);
    } else {
      navigateTo("home", null, false);
    }
  }

  function renderAll() {
    renderHero();
    renderCategoryTiles();
    renderFeaturedAndContinue();
    renderFilterPills();
    renderCatalog();
  }

  function bindEvents() {
    window.addEventListener("hashchange", handleHashRoute);

    els.playerFrame.addEventListener("load", () => {
      if (els.playerFrame.src && els.playerFrame.src !== "about:blank") {
        clearTimeout(playerTimeout);
        els.playerLoading.hidden = true;
      }
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".notif-wrap")) els.notifMenu.hidden = true;
      if (!e.target.closest(".profile-wrap")) els.profileMenu.hidden = true;
      if (!e.target.closest(".search-wrap")) els.searchSuggestions.hidden = true;

      const dot = e.target.closest("[data-hero-dot]");
      if (dot) {
        state.heroIdx = Number(dot.dataset.heroDot) || 0;
        renderHero();
        startHeroCycle();
        return;
      }

      const bm = e.target.closest("[data-bookmark]");
      if (bm) {
        e.stopPropagation();
        toggleSaved(bm.dataset.bookmark);
        return;
      }

      const dlBtn = e.target.closest("[data-action='download']");
      if (dlBtn) {
        e.stopPropagation();
        startDownload(dlBtn.dataset.slug);
        return;
      }

      const playBtn = e.target.closest("[data-action='play']");
      if (playBtn) {
        e.stopPropagation();
        openPlayer(playBtn.dataset.slug);
        return;
      }

      const tile = e.target.closest("[data-tile-cat]");
      if (tile) {
        state.category = tile.dataset.tileCat;
        navigateTo("all");
        return;
      }

      const fpill = e.target.closest("[data-filter-cat]");
      if (fpill) {
        state.category = fpill.dataset.filterCat;
        state.visibleCount = PAGE_SIZE;
        renderCategoryTiles();
        renderFilterPills();
        renderCatalog();
        return;
      }

      const libTab = e.target.closest("[data-lib-tab]");
      if (libTab) {
        state.libTab = libTab.dataset.libTab;
        els.libraryTabs.querySelectorAll("button").forEach((b) => b.classList.toggle("active", b.dataset.libTab === state.libTab));
        renderLibrary();
        return;
      }

      const authTab = e.target.closest("[data-auth-mode]");
      if (authTab) {
        openAuthModal(authTab.dataset.authMode);
        return;
      }

      const admToggle = e.target.closest("[data-adm-toggle]");
      if (admToggle) {
        const field = admToggle.dataset.admToggle === "featured" ? "isFeatured" : "isVisible";
        apiFetch(`/api/admin/games/${encodeURIComponent(admToggle.dataset.slug)}`, {
          method: "PUT",
          body: JSON.stringify({ [field]: admToggle.dataset.val === "1" }),
        }).then(() => detectBackendAndSync().then(loadAdminOverview));
        return;
      }

      const admDel = e.target.closest("[data-adm-delete]");
      if (admDel) {
        apiFetch(`/api/admin/games/${encodeURIComponent(admDel.dataset.admDelete)}`, { method: "DELETE" }).then(() =>
          detectBackendAndSync().then(loadAdminOverview)
        );
        return;
      }

      const admRole = e.target.closest("[data-adm-role]");
      if (admRole) {
        apiFetch(`/api/admin/users/${admRole.dataset.admRole}`, {
          method: "PUT",
          body: JSON.stringify({ role: admRole.dataset.next }),
        }).then(loadAdminOverview);
        return;
      }

      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        if (navBtn.dataset.nav === "home") {
          state.category = "All";
          state.platform = "all";
          state.search = "";
          els.searchInput.value = "";
          els.searchClear.hidden = true;
        }
        navigateTo(navBtn.dataset.nav);
        return;
      }

      const detailCard = e.target.closest("[data-detail-slug]");
      if (detailCard) {
        els.searchSuggestions.hidden = true;
        navigateTo("detail", detailCard.dataset.detailSlug);
      }
    });

    // Hero buttons
    els.heroPlayBtn.addEventListener("click", () => els.heroPlayBtn.dataset.slug && openPlayer(els.heroPlayBtn.dataset.slug));
    els.heroDetailsBtn.addEventListener("click", () => els.heroDetailsBtn.dataset.slug && navigateTo("detail", els.heroDetailsBtn.dataset.slug));
    els.heroApkBtn.addEventListener("click", (e) => {
      e.preventDefault();
      if (els.heroApkBtn.dataset.dlSlug) startDownload(els.heroApkBtn.dataset.dlSlug);
    });

    const launchRandom = () => {
      const playable = state.games.filter((g) => g.browserPlayable !== false);
      const pick = playable[Math.floor(Math.random() * playable.length)];
      if (pick) openPlayer(pick.slug);
    };
    els.startPlayingBtn.addEventListener("click", launchRandom);
    els.playOrbBtn.addEventListener("click", launchRandom);
    els.exploreMoreBtn.addEventListener("click", () => navigateTo("all"));

    // Detail page buttons
    els.detailBackBtn.addEventListener("click", () => navigateTo("all"));
    els.detailPlayBtn.addEventListener("click", () => state.detailSlug && openPlayer(state.detailSlug));
    els.detailDownloadBtn.addEventListener("click", () => state.detailSlug && startDownload(state.detailSlug));
    els.detailSaveBtn.addEventListener("click", () => state.detailSlug && toggleSaved(state.detailSlug));
    els.detailFavBtn.addEventListener("click", () => state.detailSlug && toggleFavourite(state.detailSlug));
    els.detailRateStars.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-rate]");
      if (!btn || !state.detailSlug) return;
      if (!state.backendAvailable || !state.user) {
        openAuthModal("login");
        return;
      }
      const score = Number(btn.dataset.rate);
      const res = await apiFetch(`/api/rate/${encodeURIComponent(state.detailSlug)}`, {
        method: "POST",
        body: JSON.stringify({ score }),
      });
      state.userRatings[state.detailSlug] = score;
      const g = getBySlug(state.detailSlug);
      if (g) {
        g.rating = res.rating;
        g.ratingCount = res.ratingCount;
      }
      renderDetailPage(state.detailSlug);
    });

    // Search & Filters
    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      state.visibleCount = PAGE_SIZE;
      els.searchClear.hidden = !state.search;
      const q = state.search.trim().toLowerCase();
      if (q.length >= 2) {
        const hits = state.games.filter((g) => g.title.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)).slice(0, 6);
        els.searchSuggestions.innerHTML = hits
          .map(
            (g) => `
            <button class="suggest-item" data-detail-slug="${esc(g.slug)}">
              <img src="${esc(g.icon)}" alt="" />
              <div><strong>${esc(g.title)}</strong><span>${esc(g.category)} &middot; ${esc(apkSize(g))}</span></div>
            </button>
          `
          )
          .join("");
        els.searchSuggestions.hidden = hits.length === 0;
      } else {
        els.searchSuggestions.hidden = true;
      }
      updateViewVisibility();
      renderCatalog();
    });

    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchSuggestions.hidden = true;
      updateViewVisibility();
      renderCatalog();
    });

    els.mobileSearchBtn.addEventListener("click", () => {
      els.searchWrap.classList.toggle("mobile-open");
      if (els.searchWrap.classList.contains("mobile-open")) els.searchInput.focus();
    });

    els.platformFilter.addEventListener("change", (e) => {
      state.platform = e.target.value;
      state.visibleCount = PAGE_SIZE;
      updateViewVisibility();
      renderCatalog();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    els.loadMoreBtn.addEventListener("click", () => {
      state.visibleCount += PAGE_SIZE;
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "All";
      state.platform = "all";
      els.searchInput.value = "";
      els.platformFilter.value = "all";
      els.searchClear.hidden = true;
      renderCategoryTiles();
      renderFilterPills();
      updateViewVisibility();
      renderCatalog();
    });

    // Menus, Theme & Settings
    els.themeToggle.addEventListener("click", toggleTheme);
    els.settingsThemeBtn.addEventListener("click", toggleTheme);
    els.clearLibraryBtn.addEventListener("click", () => {
      state.saved.clear();
      state.favourites.clear();
      state.playHistory = [];
      state.downloadHistory = [];
      localStorage.removeItem("thephi_saved");
      localStorage.removeItem("thephi_favs");
      localStorage.removeItem("thephi_plays");
      localStorage.removeItem("thephi_downloads");
      syncAuthUI();
      renderAll();
    });

    els.notifBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      els.profileMenu.hidden = true;
      els.notifMenu.hidden = !els.notifMenu.hidden;
    });

    els.profileBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      els.notifMenu.hidden = true;
      els.profileMenu.hidden = !els.profileMenu.hidden;
    });

    els.openAuthMenuBtn.addEventListener("click", () => openAuthModal("login"));
    els.settingsSignInBtn.addEventListener("click", () => openAuthModal("login"));

    const doLogout = async () => {
      await apiFetch("/api/auth/logout", { method: "POST", body: "{}" }).catch(() => {});
      state.user = null;
      syncAuthUI();
      if (state.nav === "admin") navigateTo("home");
    };
    els.logoutMenuBtn.addEventListener("click", doLogout);
    els.settingsLogoutBtn.addEventListener("click", doLogout);

    // Auth Modal Submit
    els.authClose.addEventListener("click", () => (els.authModal.hidden = true));
    els.authForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.authMsg.textContent = "";
      els.authMsg.classList.remove("error");
      try {
        if (state.authMode === "login") {
          const res = await apiFetch("/api/auth/login", {
            method: "POST",
            body: JSON.stringify({ identifier: els.authIdentifier.value, password: els.authPassword.value }),
          });
          state.user = res.user;
          await syncUserLibraryFromServer();
          els.authModal.hidden = true;
          syncAuthUI();
          renderAll();
        } else if (state.authMode === "signup") {
          const res = await apiFetch("/api/auth/signup", {
            method: "POST",
            body: JSON.stringify({ username: els.authUsername.value, email: els.authIdentifier.value, password: els.authPassword.value }),
          });
          state.user = res.user;
          els.authModal.hidden = true;
          syncAuthUI();
        } else if (state.authMode === "forgot") {
          const res = await apiFetch("/api/auth/forgot-password", {
            method: "POST",
            body: JSON.stringify({ email: els.authIdentifier.value }),
          });
          els.authMsg.textContent = res.resetCode ? `Reset code: ${res.resetCode}` : res.message;
          if (res.resetCode) openAuthModal("reset");
          els.authMsg.textContent = res.resetCode ? `Enter code: ${res.resetCode}` : res.message;
        } else if (state.authMode === "reset") {
          await apiFetch("/api/auth/reset-password", {
            method: "POST",
            body: JSON.stringify({
              email: els.authIdentifier.value,
              code: els.authResetCode.value,
              newPassword: els.authPassword.value,
            }),
          });
          openAuthModal("login");
          els.authMsg.textContent = "Password updated. Sign in now.";
        }
      } catch (err) {
        els.authMsg.textContent = err.message;
        els.authMsg.classList.add("error");
      }
    });

    // Profile form
    els.settingsProfileForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      try {
        const res = await apiFetch("/api/auth/profile", {
          method: "POST",
          body: JSON.stringify({ username: els.settingsUsername.value, newPassword: els.settingsNewPassword.value }),
        });
        state.user = res.user;
        els.settingsNewPassword.value = "";
        els.settingsProfileMsg.textContent = "Account updated.";
        els.settingsProfileMsg.classList.remove("error");
        syncAuthUI();
      } catch (err) {
        els.settingsProfileMsg.textContent = err.message;
        els.settingsProfileMsg.classList.add("error");
      }
    });

    // Admin Add Game
    els.adminRefreshBtn.addEventListener("click", loadAdminOverview);
    els.adminAddGameForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      els.admAddMsg.textContent = "Uploading & saving...";
      els.admAddMsg.classList.remove("error");
      try {
        const payload = {
          title: document.getElementById("admTitle").value,
          slug: document.getElementById("admSlug").value,
          category: document.getElementById("admCategory").value,
          version: document.getElementById("admVersion").value,
          playUrl: document.getElementById("admPlayUrl").value,
          apkUrl: document.getElementById("admApkUrl").value,
          description: document.getElementById("admDesc").value,
          controls: document.getElementById("admControls").value,
          isFeatured: document.getElementById("admFeatured").checked,
          isVisible: document.getElementById("admVisible").checked,
        };
        const thumbFile = document.getElementById("admThumbFile").files[0];
        if (thumbFile) payload.thumbnailBase64 = await readFileAsDataUrl(thumbFile);
        const zipFile = document.getElementById("admZipFile").files[0];
        if (zipFile) payload.browserPackageBase64 = await readFileAsDataUrl(zipFile);
        const pkgFile = document.getElementById("admPkgFile").files[0];
        if (pkgFile) {
          payload.downloadPackageBase64 = await readFileAsDataUrl(pkgFile);
          payload.downloadFilename = pkgFile.name;
        }
        await apiFetch("/api/admin/games", { method: "POST", body: JSON.stringify(payload) });
        els.adminAddGameForm.reset();
        els.admAddMsg.textContent = "Game published live!";
        await detectBackendAndSync();
        await loadAdminOverview();
      } catch (err) {
        els.admAddMsg.textContent = err.message;
        els.admAddMsg.classList.add("error");
      }
    });

    // Player & Toast controls
    els.playerCloseBtn.addEventListener("click", closePlayer);
    els.playerDownloadBtn.addEventListener("click", () => state.playingSlug && startDownload(state.playingSlug));
    els.playerFallbackApk.addEventListener("click", () => state.playingSlug && startDownload(state.playingSlug));
    els.playerReloadBtn.addEventListener("click", () => {
      if (els.playerFrame.src && els.playerFrame.src !== "about:blank") {
        els.playerLoading.hidden = false;
        els.playerFrame.src = els.playerFrame.src;
      }
    });
    els.playerFullscreenBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (els.playerStage.requestFullscreen) els.playerStage.requestFullscreen();
    });
    els.dlToastClose.addEventListener("click", () => (els.dlToast.hidden = true));

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== els.searchInput && els.authModal.hidden && els.playerOverlay.hidden) {
        e.preventDefault();
        els.searchWrap.classList.add("mobile-open");
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (!els.playerOverlay.hidden) closePlayer();
        else if (!els.authModal.hidden) els.authModal.hidden = true;
      }
    });
  }

  function init() {
    initTheme();
    syncAuthUI();
    renderAll();
    startHeroCycle();
    bindEvents();
    handleHashRoute();
    detectBackendAndSync();
  }

  init();
})();
