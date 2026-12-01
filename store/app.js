(function () {
  "use strict";

  const games = Array.isArray(window.PLAYSTORE_GAMES) ? window.PLAYSTORE_GAMES : [];

  const SPOTLIGHT_SLUGS = ["minecraft-1.12", "level-devil", "subway-surfers", "drift-hunters"];
  const FEATURED_SLUGS = [
    { slug: "level-devil", badge: "Popular", tagClass: "tag-popular" },
    { slug: "minecraft-1.12", badge: "New", tagClass: "tag-new" },
    { slug: "subway-surfers", badge: "Trending", tagClass: "tag-trending" },
    { slug: "angry-birds", badge: "Popular", tagClass: "tag-popular" },
    { slug: "drift-hunters", badge: "Featured", tagClass: "tag-new" },
  ];
  const TOP_DOWNLOAD_SLUGS = [
    { slug: "minecraft-1.12", downloads: "1.2M downloads" },
    { slug: "level-devil", downloads: "850K downloads" },
    { slug: "mario-64", downloads: "720K downloads" },
    { slug: "geometry-dash", downloads: "650K downloads" },
    { slug: "drift-hunters", downloads: "590K downloads" },
  ];

  const CATEGORY_TILES = [
    {
      label: "Action",
      category: "Arcade & Action",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3" stroke-linecap="round"/></svg>`,
    },
    {
      label: "Adventure",
      category: "Platformer & Parkour",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 19l6.5-10 4.5 6 3-4 4 8H3z" stroke-linejoin="round"/></svg>`,
    },
    {
      label: "Racing",
      category: "Racing & Driving",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M5 17H3v-4l2-5h11l4 5v4h-2m-4 0H9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
    },
    {
      label: "Puzzle",
      category: "Puzzle & Logic",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14 4a2 2 0 1 1 4 0h2v6a2 2 0 1 0 0 4v6h-6a2 2 0 1 0-4 0H4v-6a2 2 0 1 1 0-4V4h10z"/></svg>`,
    },
    {
      label: "Arcade",
      category: "Retro & Emulators",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="6" y="3" width="12" height="18" rx="2"/><rect x="8.5" y="6" width="7" height="5" rx="1"/><path d="M9 15h2m3 0h1" stroke-linecap="round"/></svg>`,
    },
    {
      label: "Sports",
      category: "Sports",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18M3 12h18"/></svg>`,
    },
    {
      label: "Strategy",
      category: "Strategy & Defense",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
    },
    {
      label: "Shooter",
      category: "Shooter",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M14.5 17.5L3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    },
    {
      label: "Simulation",
      category: "Simulation & Sandbox",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 14.5V21M9.8 10.7L4.5 7.5M14.2 10.7l5.3-3.2"/></svg>`,
    },
    {
      label: "More",
      category: "All",
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>`,
    },
  ];

  const ICONS = {
    play: `<svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>`,
    download: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v12m0 0l-4-4m4 4l4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    bookmark: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" stroke-linejoin="round"/></svg>`,
    bookmarkFilled: `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"/></svg>`,
  };

  function loadLibrary() {
    try {
      const raw = JSON.parse(localStorage.getItem("thephi_library") || "[]");
      return new Set(Array.isArray(raw) ? raw : []);
    } catch {
      return new Set();
    }
  }

  function saveLibrary(set) {
    localStorage.setItem("thephi_library", JSON.stringify([...set]));
  }

  const state = {
    nav: "home",
    category: "All",
    search: "",
    sort: "popular",
    heroIdx: 0,
    activeGame: null,
    library: loadLibrary(),
  };

  let heroTimer = null;

  const els = {
    homeSections: document.getElementById("homeSections"),
    communityView: document.getElementById("communityView"),
    settingsView: document.getElementById("settingsView"),
    catalogSection: document.getElementById("catalogSection"),
    catalogTitle: document.getElementById("catalogTitle"),
    catalogMeta: document.getElementById("catalogMeta"),
    filterPills: document.getElementById("filterPills"),
    catalogGrid: document.getElementById("catalogGrid"),
    emptyState: document.getElementById("emptyState"),
    resetFiltersBtn: document.getElementById("resetFiltersBtn"),
    sortSelect: document.getElementById("sortSelect"),
    searchWrap: document.getElementById("searchWrap"),
    searchInput: document.getElementById("searchInput"),
    searchClear: document.getElementById("searchClear"),
    mobileSearchBtn: document.getElementById("mobileSearchBtn"),
    themeToggle: document.getElementById("themeToggle"),
    settingsThemeBtn: document.getElementById("settingsThemeBtn"),
    clearLibraryBtn: document.getElementById("clearLibraryBtn"),
    notifBtn: document.getElementById("notifBtn"),
    notifMenu: document.getElementById("notifMenu"),
    profileBtn: document.getElementById("profileBtn"),
    profileMenu: document.getElementById("profileMenu"),
    libraryCountInline: document.getElementById("libraryCountInline"),
    heroCopy: document.getElementById("heroCopy"),
    heroPlayBtn: document.getElementById("heroPlayBtn"),
    heroApkBtn: document.getElementById("heroApkBtn"),
    heroDots: document.getElementById("heroDots"),
    categoryTiles: document.getElementById("categoryTiles"),
    featuredGrid: document.getElementById("featuredGrid"),
    topDownloadsGrid: document.getElementById("topDownloadsGrid"),
    startPlayingBtn: document.getElementById("startPlayingBtn"),
    playOrbBtn: document.getElementById("playOrbBtn"),
    exploreMoreBtn: document.getElementById("exploreMoreBtn"),
    // Modal
    detailModal: document.getElementById("detailModal"),
    modalClose: document.getElementById("modalClose"),
    modalIcon: document.getElementById("modalIcon"),
    modalTitle: document.getElementById("modalTitle"),
    modalCategory: document.getElementById("modalCategory"),
    modalRating: document.getElementById("modalRating"),
    modalApkSize: document.getElementById("modalApkSize"),
    modalVersion: document.getElementById("modalVersion"),
    modalPlayBtn: document.getElementById("modalPlayBtn"),
    modalDownloadBtn: document.getElementById("modalDownloadBtn"),
    modalSaveBtn: document.getElementById("modalSaveBtn"),
    modalOpenTabBtn: document.getElementById("modalOpenTabBtn"),
    modalDesc: document.getElementById("modalDesc"),
    modalPkg: document.getElementById("modalPkg"),
    modalApkFile: document.getElementById("modalApkFile"),
    modalFiles: document.getElementById("modalFiles"),
    similarRow: document.getElementById("similarRow"),
    // Player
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

  function apkSize(game) {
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

  function getBySlug(slug) {
    return games.find((g) => g.slug === slug) || games[0];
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

  function renderHero() {
    const list = SPOTLIGHT_SLUGS.map(getBySlug).filter(Boolean);
    if (!list.length) return;
    const active = list[state.heroIdx % list.length];
    els.heroPlayBtn.dataset.slug = active.slug;
    els.heroApkBtn.href = resolveApkUrl(active);
    els.heroApkBtn.setAttribute("download", active.apkFile);
    els.heroCopy.textContent = `Featured: ${active.title} (${apkSize(active)} APK) — plus ${games.length} browser-ready games & signed Android APKs.`;

    els.heroDots.innerHTML = list
      .map(
        (g, i) =>
          `<button class="hero-dot ${i === state.heroIdx % list.length ? "active" : ""}" data-hero-dot="${i}" aria-label="Spotlight ${esc(g.title)}"></button>`
      )
      .join("");
  }

  function startHeroCycle() {
    if (heroTimer) clearInterval(heroTimer);
    heroTimer = setInterval(() => {
      if (els.detailModal.hidden && els.playerOverlay.hidden) {
        state.heroIdx = (state.heroIdx + 1) % SPOTLIGHT_SLUGS.length;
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

  function renderFeatured() {
    const cards = FEATURED_SLUGS.map((item) => {
      const g = getBySlug(item.slug);
      return { g, badge: item.badge, tagClass: item.tagClass };
    }).filter((x) => x.g);

    els.featuredGrid.innerHTML = cards
      .map(
        ({ g, badge, tagClass }) => `
        <article class="feat-card" data-slug="${esc(g.slug)}">
          <div class="feat-art">
            <img class="feat-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
            <img class="feat-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
            <span class="feat-tag ${tagClass}">${esc(badge)}</span>
          </div>
          <div class="feat-body">
            <h3 class="feat-title" title="${esc(g.title)}">${esc(g.title)}</h3>
            <div class="feat-sub">${esc(g.category)} &middot; ${esc(apkSize(g))}</div>
            <div class="feat-actions">
              <button class="card-btn-play" data-action="play" data-slug="${esc(g.slug)}">${ICONS.play}<span>Play Now</span></button>
              <a class="card-btn-dl" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">${ICONS.download}<span>Download</span></a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderTopDownloads() {
    const items = TOP_DOWNLOAD_SLUGS.map((item) => ({ g: getBySlug(item.slug), downloads: item.downloads })).filter((x) => x.g);
    els.topDownloadsGrid.innerHTML = items
      .map(
        ({ g, downloads }) => `
        <article class="td-card" data-slug="${esc(g.slug)}">
          <div class="td-art">
            <img class="td-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
            <img class="td-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
          </div>
          <div class="td-meta">
            <strong title="${esc(g.title)}">${esc(g.title)}</strong>
            <span>${esc(downloads)}</span>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderFilterPills() {
    const counts = new Map();
    for (const g of games) counts.set(g.category, (counts.get(g.category) || 0) + 1);
    const cats = ["All", ...[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([c]) => c)];

    els.filterPills.innerHTML = cats
      .map((cat) => {
        const count = cat === "All" ? games.length : counts.get(cat);
        return `<button class="fpill ${state.category === cat ? "active" : ""}" data-filter-cat="${esc(cat)}">${esc(cat)} (${count})</button>`;
      })
      .join("");
  }

  function getFilteredGames() {
    const q = state.search.trim().toLowerCase();
    let list = games.filter((g) => {
      if (state.nav === "library" && !state.library.has(g.slug)) return false;
      if (state.category !== "All" && g.category !== state.category) return false;
      if (!q) return true;
      return (
        g.title.toLowerCase().includes(q) ||
        g.slug.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q) ||
        g.description.toLowerCase().includes(q)
      );
    });

    const sortMode = state.nav === "leaderboard" ? "rating" : state.sort;
    const rankMap = new Map(SPOTLIGHT_SLUGS.map((s, i) => [s, i]));
    if (sortMode === "popular") {
      list.sort((a, b) => {
        const ra = rankMap.has(a.slug) ? rankMap.get(a.slug) : 999;
        const rb = rankMap.has(b.slug) ? rankMap.get(b.slug) : 999;
        if (ra !== rb) return ra - rb;
        if (b.rating !== a.rating) return b.rating - a.rating;
        return a.title.localeCompare(b.title);
      });
    } else if (sortMode === "rating") {
      list.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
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
    const isSearching = state.search.trim().length > 0;
    const showHome = state.nav === "home" && !isSearching && state.category === "All";

    els.homeSections.hidden = !showHome;
    els.communityView.hidden = state.nav !== "community";
    els.settingsView.hidden = state.nav !== "settings";
    els.catalogSection.hidden = state.nav === "community" || state.nav === "settings";

    const titles = {
      home: "All Games & APKs",
      all: "All Games Library",
      webplay: "Web Play — Instant Browser Games",
      downloads: "APK Downloads — Android Builds",
      library: "My Library",
      leaderboard: "Top Charts & Leaderboard",
    };
    els.catalogTitle.textContent =
      state.category !== "All" && state.nav !== "library"
        ? `${state.category}`
        : titles[state.nav] || "All Games & APKs";

    const list = getFilteredGames();
    els.catalogMeta.textContent = `Showing ${list.length} of ${games.length} games & signed Android APKs`;
    els.libraryCountInline.textContent = String(state.library.size);

    if (!list.length) {
      els.catalogGrid.innerHTML = "";
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    els.catalogGrid.innerHTML = list
      .map((g) => {
        const saved = state.library.has(g.slug);
        return `
          <article class="game-card" data-slug="${esc(g.slug)}">
            <div class="game-art">
              <img class="game-art-blur" src="${esc(g.icon)}" alt="" loading="lazy" />
              <img class="game-icon" src="${esc(g.icon)}" alt="${esc(g.title)}" loading="lazy" />
              <span class="apk-size-chip">${esc(apkSize(g))}</span>
              <button class="bookmark-btn ${saved ? "saved" : ""}" data-bookmark="${esc(g.slug)}" title="Save to My Library" aria-label="Save to My Library">
                ${saved ? ICONS.bookmarkFilled : ICONS.bookmark}
              </button>
            </div>
            <div class="game-body">
              <h3 class="game-title" title="${esc(g.title)}">${esc(g.title)}</h3>
              <div class="game-sub">
                <span>${esc(g.category)}</span>
                <span>${g.rating} ★</span>
              </div>
              <div class="feat-actions">
                <button class="card-btn-play" data-action="play" data-slug="${esc(g.slug)}">${ICONS.play}<span>Play</span></button>
                <a class="card-btn-dl" href="${esc(resolveApkUrl(g))}" download="${esc(g.apkFile)}" data-stop="true">${ICONS.download}<span>APK</span></a>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setNav(nav) {
    state.nav = nav;
    document.querySelectorAll("[data-nav]").forEach((el) => {
      if (el.classList.contains("side-link") || el.classList.contains("mb-item")) {
        el.classList.toggle("active", el.dataset.nav === nav);
      }
    });
    els.notifMenu.hidden = true;
    els.profileMenu.hidden = true;
    renderCategoryTiles();
    renderCatalog();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleBookmark(slug) {
    if (state.library.has(slug)) {
      state.library.delete(slug);
    } else {
      state.library.add(slug);
    }
    saveLibrary(state.library);
    renderCatalog();
    if (state.activeGame && state.activeGame.slug === slug) {
      els.modalSaveBtn.textContent = state.library.has(slug) ? "Saved in Library" : "Save to Library";
    }
  }

  function openDetail(slug) {
    const g = getBySlug(slug);
    if (!g) return;
    state.activeGame = g;

    els.modalIcon.src = g.icon;
    els.modalTitle.textContent = g.title;
    els.modalCategory.textContent = g.category;
    els.modalRating.textContent = `${g.rating} ★`;
    els.modalApkSize.textContent = apkSize(g);
    els.modalVersion.textContent = g.version || "1.0.0";
    els.modalDownloadBtn.href = resolveApkUrl(g);
    els.modalDownloadBtn.setAttribute("download", g.apkFile);
    els.modalOpenTabBtn.href = g.playUrl;
    els.modalSaveBtn.textContent = state.library.has(g.slug) ? "Saved in Library" : "Save to Library";
    els.modalDesc.textContent = g.description;
    els.modalPkg.textContent = g.packageName;
    els.modalApkFile.textContent = g.apkFile;
    els.modalFiles.textContent = `${g.fileCount} files (${g.sizeText})`;

    const similar = games.filter((x) => x.slug !== g.slug && x.category === g.category).slice(0, 4);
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
    if (els.playerOverlay.hidden) document.body.style.overflow = "";
  }

  function openPlayer(slug) {
    const g = getBySlug(slug);
    if (!g) return;
    closeDetail();

    els.playerIcon.src = g.icon;
    els.playerTitle.textContent = g.title;
    els.playerCategory.textContent = `${g.category} · ${apkSize(g)} APK`;
    els.playerApkBtn.href = resolveApkUrl(g);
    els.playerApkBtn.setAttribute("download", g.apkFile);
    els.playerExternalBtn.href = g.playUrl;
    els.playerFrame.src = g.playUrl;
    els.playerOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closePlayer() {
    els.playerFrame.src = "about:blank";
    els.playerOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  function bindEvents() {
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".notif-wrap")) els.notifMenu.hidden = true;
      if (!e.target.closest(".profile-wrap")) els.profileMenu.hidden = true;

      if (e.target.closest("[data-stop='true']")) return;

      const dot = e.target.closest("[data-hero-dot]");
      if (dot) {
        e.stopPropagation();
        state.heroIdx = Number(dot.dataset.heroDot) || 0;
        renderHero();
        startHeroCycle();
        return;
      }

      const bm = e.target.closest("[data-bookmark]");
      if (bm) {
        e.stopPropagation();
        toggleBookmark(bm.dataset.bookmark);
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
        setNav("all");
        renderFilterPills();
        renderCatalog();
        els.catalogSection.scrollIntoView({ behavior: "smooth" });
        return;
      }

      const fpill = e.target.closest("[data-filter-cat]");
      if (fpill) {
        state.category = fpill.dataset.filterCat;
        renderCategoryTiles();
        renderFilterPills();
        renderCatalog();
        return;
      }

      const navBtn = e.target.closest("[data-nav]");
      if (navBtn) {
        if (navBtn.dataset.nav === "home") {
          state.category = "All";
          state.search = "";
          els.searchInput.value = "";
          els.searchClear.hidden = true;
          renderFilterPills();
        }
        setNav(navBtn.dataset.nav);
        return;
      }

      const card = e.target.closest("[data-slug]");
      if (card) {
        openDetail(card.dataset.slug);
      }
    });

    els.heroPlayBtn.addEventListener("click", () => {
      if (els.heroPlayBtn.dataset.slug) openPlayer(els.heroPlayBtn.dataset.slug);
    });

    const launchFeatured = () => {
      const pick = games[Math.floor(Math.random() * games.length)];
      if (pick) openPlayer(pick.slug);
    };
    els.startPlayingBtn.addEventListener("click", launchFeatured);
    els.playOrbBtn.addEventListener("click", launchFeatured);
    els.exploreMoreBtn.addEventListener("click", () => setNav("leaderboard"));

    els.themeToggle.addEventListener("click", toggleTheme);
    els.settingsThemeBtn.addEventListener("click", toggleTheme);

    els.clearLibraryBtn.addEventListener("click", () => {
      state.library.clear();
      saveLibrary(state.library);
      renderCatalog();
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

    els.mobileSearchBtn.addEventListener("click", () => {
      els.searchWrap.classList.toggle("mobile-open");
      if (els.searchWrap.classList.contains("mobile-open")) els.searchInput.focus();
    });

    els.searchInput.addEventListener("input", (e) => {
      state.search = e.target.value;
      els.searchClear.hidden = !state.search;
      renderCatalog();
    });

    els.searchClear.addEventListener("click", () => {
      state.search = "";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      renderCatalog();
      els.searchInput.focus();
    });

    els.resetFiltersBtn.addEventListener("click", () => {
      state.search = "";
      state.category = "All";
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      renderCategoryTiles();
      renderFilterPills();
      renderCatalog();
    });

    els.sortSelect.addEventListener("change", (e) => {
      state.sort = e.target.value;
      renderCatalog();
    });

    els.modalClose.addEventListener("click", closeDetail);
    els.detailModal.addEventListener("click", (e) => {
      if (e.target === els.detailModal) closeDetail();
    });
    els.modalPlayBtn.addEventListener("click", () => {
      if (state.activeGame) openPlayer(state.activeGame.slug);
    });
    els.modalSaveBtn.addEventListener("click", () => {
      if (state.activeGame) toggleBookmark(state.activeGame.slug);
    });

    els.playerCloseBtn.addEventListener("click", closePlayer);
    els.playerReloadBtn.addEventListener("click", () => {
      if (els.playerFrame.src && els.playerFrame.src !== "about:blank") {
        els.playerFrame.src = els.playerFrame.src;
      }
    });
    els.playerFullscreenBtn.addEventListener("click", () => {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (els.playerStage.requestFullscreen) els.playerStage.requestFullscreen();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && document.activeElement !== els.searchInput && els.detailModal.hidden && els.playerOverlay.hidden) {
        e.preventDefault();
        els.searchWrap.classList.add("mobile-open");
        els.searchInput.focus();
      } else if (e.key === "Escape") {
        if (!els.playerOverlay.hidden) closePlayer();
        else if (!els.detailModal.hidden) closeDetail();
      }
    });
  }

  function init() {
    initTheme();
    renderHero();
    startHeroCycle();
    renderCategoryTiles();
    renderFeatured();
    renderTopDownloads();
    renderFilterPills();
    renderCatalog();
    bindEvents();
  }

  init();
})();
