// ==========================================
// 0. KUNCI HALAMAN & ANIMASI BUKA UNDANGAN
// ==========================================
const isPreview = new URLSearchParams(window.location.search).has("preview");
const openBtn = document.querySelector('#cover a[href="#greeting"]');
const topNav = document.querySelector("nav");

// Pengaturan animasi
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

const effectsReady =
  getComputedStyle(document.documentElement)
    .getPropertyValue("--wedding-effects-ready")
    .trim() === "1";

if (effectsReady) {
  document.documentElement.classList.add("wedding-motion");
}

if (!isPreview && openBtn) {
  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  window.scrollTo({ top: 0, behavior: "instant" });

  document.documentElement.classList.add("overflow-hidden");
  document.body.classList.add("overflow-hidden", "h-screen");

  if (topNav) topNav.classList.add("hidden");

  let opened = false;

  openBtn.addEventListener("click", (e) => {
    e.preventDefault();

    if (opened) {
      document.getElementById("greeting")?.scrollIntoView({
        behavior: motionPreference.matches ? "instant" : "smooth",
      });
      return;
    }

    opened = true;

    const greeting = document.getElementById("greeting");

    const unlock = () => {
      // Sembunyikan cover
      if (greeting) {
        document
          .getElementById("cover")
          ?.style.setProperty("display", "none", "important");

        topNav?.querySelector('a[href="#cover"]')?.remove();
      }

      // Buka akses scroll
      document.documentElement.classList.remove("overflow-hidden");

      document.body.classList.remove("overflow-hidden", "h-screen");

      // Tampilkan navbar
      if (topNav) {
        topNav.classList.remove("hidden");
        topNav.hidden = false;
      }

      // Pastikan tombol musik muncul
      const musicControl = document.getElementById("music-control");

      if (musicControl) {
        musicControl.hidden = false;
      }

      // Aktifkan efek Greeting
      document.body.classList.add("invitation-opened");

      // Reset posisi scroll horizontal dan vertikal
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "instant",
      });
    };

    const focusGreeting = () => {
      if (!greeting) return;

      greeting.setAttribute("tabindex", "-1");
      greeting.focus({ preventScroll: true });
    };

    // Fallback jika CSS animasi tidak tersedia
    if (!effectsReady || motionPreference.matches || !greeting) {
      unlock();

      greeting?.scrollIntoView({
        behavior: "instant",
        block: "start",
      });

      focusGreeting();
      return;
    }

    // Membuat elemen tirai pembuka
    const curtain = document.createElement("div");

    curtain.className = "wedding-curtain";
    curtain.setAttribute("aria-hidden", "true");

    document.body.appendChild(curtain);

    // Memastikan posisi awal tirai sudah dirender
    void curtain.offsetWidth;

    curtain.classList.add("is-closed");

    setTimeout(() => {
      unlock();

      // Berpindah section ketika layar tertutup tirai
      greeting.scrollIntoView({
        behavior: "instant",
        block: "start",
        inline: "nearest",
      });

      focusGreeting();

      // Membuka tirai secara perlahan
      requestAnimationFrame(() => {
        curtain.classList.add("is-opening");
        curtain.classList.remove("is-closed");

        setTimeout(() => {
          curtain.remove();
        }, 900);
      });
    }, 680);
  });
}

// ==========================================
// 1. NAVBAR DROPDOWN (MENU 3 TITIK)
// ==========================================
const menuBtn = document.getElementById("menu-btn");
const menuDropdown = document.getElementById("menu-dropdown");

if (menuBtn && menuDropdown) {
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    menuDropdown.classList.toggle("hidden");
  });

  // Tutup dropdown ketika klik di luar menu
  document.addEventListener("click", (e) => {
    if (!menuBtn.contains(e.target) && !menuDropdown.contains(e.target)) {
      menuDropdown.classList.add("hidden");
    }
  });

  // Tutup menu ketika link diklik
  const menuLinks = menuDropdown.querySelectorAll("a");

  menuLinks.forEach((link) => {
    link.addEventListener("click", () => {
      menuDropdown.classList.add("hidden");
    });
  });
}

// ==========================================
// DOM CONTENT LOADED
// ==========================================
document.addEventListener("DOMContentLoaded", () => {
  // ==========================================
  // 2. GALERI INFINITE CAROUSEL
  // ==========================================
  const container = document.getElementById("gallery-container");
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");

  if (container && btnPrev && btnNext) {
    const originalItems = Array.from(
      container.querySelectorAll(".gallery-item"),
    );

    const N = originalItems.length;

    // Duplikasi foto untuk infinite carousel
    originalItems.forEach((item) => {
      const cloneBefore = item.cloneNode(true);
      container.prepend(cloneBefore);

      const cloneAfter = item.cloneNode(true);
      container.appendChild(cloneAfter);
    });

    const allItems = Array.from(container.querySelectorAll(".gallery-item"));

    // Aktifkan lightbox
    initGalleryLightbox(container, originalItems);

    // Padding otomatis supaya foto berada di tengah
    const updatePadding = () => {
      if (!allItems[0]) return;

      const pad = window.innerWidth / 2 - allItems[0].offsetWidth / 2;

      container.style.paddingLeft = `${Math.max(0, pad)}px`;

      container.style.paddingRight = `${Math.max(0, pad)}px`;
    };

    updatePadding();

    let currentIndex = N;

    // Scroll menuju foto tertentu
    const scrollToIndex = (index, smooth = true) => {
      if (index < 0 || index >= allItems.length) return;

      const item = allItems[index];

      const left =
        item.offsetLeft - container.clientWidth / 2 + item.offsetWidth / 2;

      container.scrollTo({
        left,
        behavior: smooth && !motionPreference.matches ? "smooth" : "instant",
      });
    };

    // Posisi awal carousel
    setTimeout(() => {
      scrollToIndex(currentIndex, false);
      updateHighlights();
    }, 100);

    // Efek foto tengah lebih besar
    const updateHighlights = () => {
      const containerCenter =
        container.getBoundingClientRect().left + container.clientWidth / 2;

      let minDistance = Infinity;
      let activeIdx = currentIndex;

      allItems.forEach((item, idx) => {
        const rect = item.getBoundingClientRect();

        const itemCenter = rect.left + rect.width / 2;

        const distance = Math.abs(containerCenter - itemCenter);

        if (distance < minDistance) {
          minDistance = distance;
          activeIdx = idx;
        }
      });

      currentIndex = activeIdx;

      allItems.forEach((item, idx) => {
        if (idx === activeIdx) {
          item.classList.add(
            "scale-110",
            "z-10",
            "shadow-2xl",
            "ring-4",
            "ring-brown/40",
            "opacity-100",
          );

          item.classList.remove("scale-90", "opacity-50");
        } else {
          item.classList.remove(
            "scale-110",
            "z-10",
            "shadow-2xl",
            "ring-4",
            "ring-brown/40",
            "opacity-100",
          );

          item.classList.add("scale-90", "opacity-50");
        }
      });
    };

    // Infinite loop ketika scroll berhenti
    let scrollTimer;
    let isJumping = false;

    container.addEventListener("scroll", () => {
      updateHighlights();

      clearTimeout(scrollTimer);

      scrollTimer = setTimeout(() => {
        if (isJumping) return;

        if (currentIndex < N) {
          isJumping = true;
          currentIndex += N;

          scrollToIndex(currentIndex, false);

          setTimeout(() => {
            isJumping = false;
            updateHighlights();
          }, 50);
        } else if (currentIndex >= N * 2) {
          isJumping = true;
          currentIndex -= N;

          scrollToIndex(currentIndex, false);

          setTimeout(() => {
            isJumping = false;
            updateHighlights();
          }, 50);
        }
      }, 150);
    });

    // Tombol previous
    btnPrev.addEventListener("click", () => {
      currentIndex--;
      scrollToIndex(currentIndex, true);
    });

    // Tombol next
    btnNext.addEventListener("click", () => {
      currentIndex++;
      scrollToIndex(currentIndex, true);
    });

    // Penyesuaian ketika ukuran layar berubah
    window.addEventListener("resize", () => {
      updatePadding();
      updateHighlights();
    });
  }

  // ==========================================
  // 3. RSVP FORM SUBMIT
  // ==========================================
  const rsvpForm = document.querySelector("#rsvp form");

  if (rsvpForm) {
    rsvpForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = new FormData(rsvpForm);
      data.append("code", window.GUEST_CODE || "");
      const submitBtn = rsvpForm.querySelector('button[type="submit"]');
      submitBtn.disabled = true;

      try {
        const res = await fetch("api/rsvp.php", {
          method: "POST",
          body: data,
        });

        if (res.ok) {
          showSuccessEnvelope(
            "Terima kasih! Konfirmasi kehadiran Anda telah berhasil dikirim.",
          );
        } else {
          alert("Maaf, data belum lengkap atau terjadi kesalahan.");
        }
      } catch (error) {
        console.error(error);

        alert("Gagal mengirim RSVP. Silakan coba kembali.");
      } finally {
        submitBtn.disabled = false;
      }
    });
  }

  // ==========================================
  // 4. COUNTDOWN
  // ==========================================
  const cdDays = document.getElementById("cd-days");

  if (cdDays && window.EVENT_DATE) {
    const target = new Date(window.EVENT_DATE).getTime();

    const tick = () => {
      const diff = Math.max(0, target - Date.now());

      const set = (id, v) => {
        const el = document.getElementById(id);

        if (!el) return;

        const newValue = String(v).padStart(2, "0");

        // Jangan animasikan jika angka tidak berubah
        if (el.textContent === newValue) return;

        el.textContent = newValue;

        // Ulangi animasi flip
        el.classList.remove("countdown-flip");

        void el.offsetWidth;

        el.classList.add("countdown-flip");
      };

      set("cd-days", Math.floor(diff / 86400000));

      set("cd-hours", Math.floor((diff % 86400000) / 3600000));

      set("cd-mins", Math.floor((diff % 3600000) / 60000));

      set("cd-secs", Math.floor((diff % 60000) / 1000));
    };

    tick();

    setInterval(tick, 1000);
  }

  // ==========================================
  // 5. WEDDING WISHES
  // ==========================================
  const wishForm = document.getElementById("wishes-form");
  const wishNameInput = document.getElementById("wish-name");
  const wishTextInput = document.getElementById("wish-text");
  const charCountSpan = document.getElementById("char-count");
  const wishesList = document.getElementById("wishes-list");

  // ------------------------------------------
  // A. Counter sisa huruf secara real-time
  // ------------------------------------------
  if (wishTextInput && charCountSpan) {
    wishTextInput.addEventListener("input", function () {
      const remaining = 300 - this.value.length;

      charCountSpan.textContent = `Sisa huruf: ${remaining}`;
    });
  }

  // ------------------------------------------
  // B. Submit ucapan tanpa reload halaman
  // ------------------------------------------
  if (wishForm && wishesList) {
    wishForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const name = wishNameInput.value.trim();
      const text = wishTextInput.value.trim();

      if (name && text) {
        const data = new FormData();

        data.append("name", name);
        data.append("message", text);
        data.append("code", window.GUEST_CODE || "");

        const res = await fetch("api/wish.php", {
          method: "POST",
          body: data,
        });

        if (!res.ok) {
          alert("Ucapan gagal dikirim.");
          return;
        }

        const initial = name.charAt(0).toUpperCase();

        const newWishCard = document.createElement("div");

        newWishCard.className =
          "bg-white p-5 rounded-2xl shadow-sm flex items-start gap-4 transition-all duration-300";

        newWishCard.innerHTML = `
          <div class="w-12 h-12 bg-sage rounded-full
                      flex items-center justify-center
                      text-brown font-bold text-xl shrink-0">
            ${escapeHtml(initial)}
          </div>

          <div class="flex-1 min-w-0">

            <p class="font-bold text-gray-800 text-base
                      mb-1 truncate">
              ${escapeHtml(name)}
            </p>

            <p class="text-gray-600 text-sm leading-relaxed">
              ${escapeHtml(text)}
            </p>

          </div>
        `;

        // Masukkan ucapan baru ke bagian paling atas
        wishesList.prepend(newWishCard);

        // Reset form
        wishForm.reset();

        charCountSpan.textContent = "Sisa huruf: 300";

        wishesList.scrollTop = 0;

        // Tampilkan animasi amplop
        showSuccessEnvelope(
          "Terima kasih atas doa dan ucapan yang telah diberikan kepada kami.",
        );
      }
    });
  }

  // ------------------------------------------
  // C. Autoscroll Wedding Wishes
  // ------------------------------------------
  if (wishesList) {
    let isHovered = false;
    let isResetting = false;
    let scrollAccumulator = 0;

    const scrollSpeed = 0.25;

    wishesList.classList.add("transition-opacity", "duration-500");

    wishesList.addEventListener("mouseenter", () => {
      isHovered = true;
    });

    wishesList.addEventListener("mouseleave", () => {
      isHovered = false;
    });

    wishesList.addEventListener("touchstart", () => {
      isHovered = true;
    });

    wishesList.addEventListener("touchend", () => {
      isHovered = false;
    });

    function autoScrollWishes() {
      if (
        !motionPreference.matches &&
        !isHovered &&
        !isResetting &&
        wishesList.scrollHeight > wishesList.clientHeight
      ) {
        scrollAccumulator += scrollSpeed;

        if (scrollAccumulator >= 1) {
          const step = Math.floor(scrollAccumulator);

          scrollAccumulator -= step;

          // Ketika scroll mencapai bagian paling bawah
          if (
            Math.ceil(wishesList.scrollTop + wishesList.clientHeight) >=
            wishesList.scrollHeight - 2
          ) {
            isResetting = true;

            // Fade out
            wishesList.style.opacity = "0";

            setTimeout(() => {
              wishesList.scrollTop = 0;

              // Fade in kembali
              setTimeout(() => {
                wishesList.style.opacity = "1";
                isResetting = false;
              }, 50);
            }, 500);
          } else {
            wishesList.scrollTop += step;
          }
        }
      }

      requestAnimationFrame(autoScrollWishes);
    }

    requestAnimationFrame(autoScrollWishes);
  }

  // ------------------------------------------
  // D. Sanitasi HTML untuk mencegah XSS
  // ------------------------------------------
  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }
});

// ==========================================
// 6. WEDDING EFFECTS
// ANIMASI SCROLL REVEAL & ORNAMEN
// ==========================================
function initWeddingEffects() {
  // Animasi hanya berjalan jika CSS tersedia
  if (!effectsReady || !("IntersectionObserver" in window)) {
    return;
  }

  // ------------------------------------------
  // A. INTERSECTION OBSERVER
  // ------------------------------------------
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add("is-visible");

        // Animasi cukup dijalankan sekali
        observer.unobserve(entry.target);
      });
    },

    {
      threshold: 0.06,
      rootMargin: "0px 0px -5% 0px",
    },
  );

  // ------------------------------------------
  // B. FUNGSI SCROLL REVEAL
  // ------------------------------------------
  function reveal(selector, effect = "fade-up", stagger = 0, card = false) {
    document.querySelectorAll(selector).forEach((el, index) => {
      if (el.classList.contains("wedding-reveal")) {
        return;
      }

      el.classList.add(
        "wedding-reveal",
        typeof effect === "function" ? effect(index) : effect,
      );

      if (card) {
        el.classList.add("wedding-hover-card");
      }

      // Memberikan delay antar elemen
      el.style.setProperty(
        "--reveal-delay",
        `${Math.min(index * stagger, 420)}ms`,
      );

      revealObserver.observe(el);
    });
  }

  // ------------------------------------------
  // C. ANIMASI SECTION GREETING
  // ------------------------------------------
  reveal("#greeting > div.relative > *", "fade-up", 130);

  // ------------------------------------------
  // D. ANIMASI BRIDE & GROOM
  // ------------------------------------------
  reveal("#mempelai .max-w-5xl > h2");

  reveal(
    "#mempelai .max-w-5xl > .flex > div",

    (i) => ["from-left", "soft-zoom", "from-right"][i] || "fade-up",

    130,
  );

  // ------------------------------------------
  // E. ANIMASI COUNTDOWN
  // ------------------------------------------
  reveal("#countdown .max-w-4xl > div:first-child", "soft-zoom");

  reveal("#countdown .grid > div", "fade-up", 100, true);

  // ------------------------------------------
  // F. ANIMASI LOVE STORY
  // ------------------------------------------
  reveal("#story h2");

  reveal("#story .grid > div", "fade-up", 150, true);

  // ------------------------------------------
  // G. ANIMASI GALLERY
  // ------------------------------------------
  reveal("#gallery .relative.z-20 > div:first-child");

  // Animasi wrapper agar tidak bentrok
  // dengan transform milik carousel
  reveal("#gallery .relative.z-20 > div:nth-child(2)", "fade-up");

  // ------------------------------------------
  // H. ANIMASI LOKASI & JADWAL
  // ------------------------------------------
  reveal(
    "#location .relative.z-10 > h2, " +
      "#location .relative.z-10 > p, " +
      "#location .relative.z-10 > div:not(.grid)",
    "fade-up",
    80,
  );

  reveal("#location .grid > div", "fade-up", 120, true);

  // ------------------------------------------
  // I. ANIMASI RSVP
  // ------------------------------------------
  reveal("#rsvp h2");

  reveal("#rsvp form", "fade-up");

  // ------------------------------------------
  // J. ANIMASI WEDDING WISHES
  // ------------------------------------------
  reveal("#wishes h2");

  reveal("#wishes form", "fade-up");

  reveal("#wishes-list", "fade-up");

  // ------------------------------------------
  // L. ANIMASI ORNAMEN BUNGA & KUPU-KUPU
  // ------------------------------------------
  const ornaments = document.querySelectorAll(
    'section > img[src*="halaman1-"], ' +
      'section > img[src*="halaman2-"], ' +
      '#mempelai > div > img[src*="halaman2-"], ' +
      '#countdown img[src*="kupu-"]',
  );

  const ornamentObserver = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => {
      target.classList.toggle("is-in-view", isIntersecting);
    });
  });

  ornaments.forEach((img) => {
    const isButterfly = img.getAttribute("src").includes("kupu-");

    img.classList.add(isButterfly ? "wedding-butterfly" : "wedding-flower");

    ornamentObserver.observe(img);
  });
}

// ==========================================
// 10. BACKGROUND MUSIC
// ==========================================

function initMusic() {
  const music = document.getElementById("bg-music");
  const musicControl = document.getElementById("music-control");
  const musicBtn = document.getElementById("music-btn");

  if (!music || !musicControl || !musicBtn) return;

  // Mencegah inisialisasi ganda
  if (musicBtn.dataset.initialized === "true") return;

  musicBtn.dataset.initialized = "true";

  music.volume = 0.5;

  // Mengatur warna dan rotasi ikon musik
  function updateMusicState() {
    const isPlaying = !music.paused && !music.ended && !music.error;

    musicBtn.classList.toggle("is-playing", isPlaying);

    musicBtn.setAttribute("aria-pressed", String(isPlaying));

    musicBtn.setAttribute(
      "aria-label",
      isPlaying ? "Jeda musik" : "Putar musik",
    );

    musicBtn.title = isPlaying ? "Jeda musik" : "Putar musik";
  }

  // Memutar musik
  function playMusic() {
    music.volume = 0.5;

    music
      .play()
      .then(updateMusicState)
      .catch((error) => {
        console.warn("Musik gagal diputar:", error);

        updateMusicState();
      });
  }

  // Musik langsung diputar saat buka undangan
  if (!isPreview && openBtn) {
    openBtn.addEventListener(
      "click",
      () => {
        musicControl.hidden = false;

        playMusic();
      },
      { once: true, capture: true },
    );
  } else {
    musicControl.hidden = false;
  }

  // Tombol Music ON dan OFF
  musicBtn.addEventListener("click", () => {
    if (music.paused) {
      playMusic();
    } else {
      music.pause();
    }
  });

  // Sinkronisasi status musik
  music.addEventListener("play", updateMusicState);
  music.addEventListener("pause", updateMusicState);
  music.addEventListener("ended", updateMusicState);
  music.addEventListener("error", updateMusicState);

  updateMusicState();
}

// inisialisasi
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMusic);
} else {
  initMusic();
}

// ==========================================
// 7. INISIALISASI ANIMASI
// ==========================================
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initWeddingEffects);
} else {
  initWeddingEffects();
}

// ==========================================
// 8. GOLDEN SPARKLES PER SECTION
// ==========================================

function initFireflies() {
  const sections = document.querySelectorAll(
    "#cover, #greeting, #mempelai, #countdown, " +
      "#story, #gallery, #location, #rsvp, #wishes",
  );

  const isMobile = window.innerWidth < 768;

  sections.forEach((section) => {
    // Mencegah pembuatan container ganda
    if (section.querySelector(".firefly-container")) {
      return;
    }

    const isCover = section.id === "cover";

    section.classList.add("firefly-host");

    const container = document.createElement("span");

    container.className = isCover
      ? "firefly-container"
      : "firefly-container main-sparkles";

    container.setAttribute("aria-hidden", "true");

    section.appendChild(container);

    // Jumlah partikel
    const fireflyCount = isCover ? (isMobile ? 25 : 55) : isMobile ? 18 : 40;

    for (let i = 0; i < fireflyCount; i++) {
      const firefly = document.createElement("span");

      firefly.className = "firefly";

      // Ukuran partikel
      const size = isCover ? Math.random() * 5 + 3 : Math.random() * 2 + 3;

      // Kecepatan animasi
      const duration = isCover ? Math.random() * 8 + 6 : Math.random() * 6 + 7;

      const delay = -Math.random() * duration;

      // Jangkauan pergerakan
      const drift = isCover
        ? Math.random() * 180 - 90
        : Math.random() * 40 - 20;

      // Posisi horizontal partikel
      let left;

      if (isCover) {
        // Cover: tersebar di seluruh halaman
        left = Math.random() * 100;
      } else if (isMobile) {
        // Main mobile: sisi kiri dan kanan
        left = i % 2 === 0 ? 7 + Math.random() * 7 : 86 + Math.random() * 7;
      } else {
        // Main desktop: sedikit menjauh
        // dari ornamen bunga di pinggir
        left = i % 2 === 0 ? 14 + Math.random() * 11 : 75 + Math.random() * 11;
      }

      // Posisi vertikal
      const top = isCover ? Math.random() * 100 : 12 + Math.random() * 76;

      firefly.style.left = `${left}%`;
      firefly.style.top = `${top}%`;

      firefly.style.setProperty("--size", `${size}px`);

      firefly.style.setProperty("--duration", `${duration}s`);

      firefly.style.setProperty("--delay", `${delay}s`);

      firefly.style.setProperty("--drift", `${drift}px`);

      container.appendChild(firefly);
    }
  });
}

// Menjalankan efek kunang-kunang
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initFireflies();
    initCoverLeaves();
  });
} else {
  initFireflies();
  initCoverLeaves();
}

const fireflyCount = window.innerWidth < 768 ? 18 : 35;
// Di dalam perulangan:
const size = Math.random() * 1.5 + 1.5;
const duration = Math.random() * 6.5 + 9.75;

// ==========================================
// 9. FALLING LEAVES EFFECT
// ==========================================

function initCoverLeaves() {
  const cover = document.getElementById("cover");

  if (!cover) return;

  if (cover.querySelector(".cover-leaf-layer")) {
    return;
  }

  const leafLayer = document.createElement("div");

  leafLayer.className = "cover-leaf-layer";
  leafLayer.setAttribute("aria-hidden", "true");

  cover.appendChild(leafLayer);

  const leafCount = window.innerWidth < 768 ? 4 : 8;

  for (let i = 0; i < leafCount; i++) {
    const leaf = document.createElement("span");

    leaf.className = "cover-leaf";

    // Ukuran daun: 14 - 30 px
    const size = Math.random() * 16 + 14;

    // Durasi jatuh: 8 - 15 detik
    const duration = Math.random() * 10 + 20;

    // Agar daun langsung tersebar
    const delay = -Math.random() * duration;

    // Arah angin
    const drift = Math.random() * 140 - 70;

    // Daun hanya berada di sisi kiri dan kanan
    const left = i % 2 === 0 ? Math.random() * 30 : 70 + Math.random() * 30;

    leaf.style.left = `${left}%`;

    leaf.style.setProperty("--leaf-size", `${size}px`);

    leaf.style.setProperty("--leaf-duration", `${duration}s`);

    leaf.style.setProperty("--leaf-delay", `${delay}s`);

    leaf.style.setProperty("--leaf-drift", `${drift}px`);

    leafLayer.appendChild(leaf);
  }
}

// ==========================================
// 11. GREETING PARALLAX EFFECT
// ==========================================

function initGreetingParallax() {
  const greeting = document.getElementById("greeting");

  if (!greeting) return;

  const ornaments = greeting.querySelectorAll(':scope > img[src*="gold-"]');

  if (!ornaments.length) return;

  let ticking = false;

  function updateParallax() {
    ticking = false;

    if (motionPreference.matches) {
      ornaments.forEach((ornament) => {
        ornament.style.setProperty("--wedding-parallax-y", "0px");
      });

      return;
    }

    const rect = greeting.getBoundingClientRect();

    // Jalankan hanya saat Greeting terlihat
    if (rect.bottom <= 0 || rect.top >= window.innerHeight) {
      return;
    }

    const center = rect.top + rect.height / 2;

    const distance = window.innerHeight / 2 - center;

    // Batasi gerakan agar tidak berlebihan
    const offset = Math.max(-18, Math.min(18, distance * 0.08));

    ornaments.forEach((ornament) => {
      ornament.style.setProperty("--wedding-parallax-y", `${offset}px`);
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;

      requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });

  window.addEventListener("resize", requestUpdate);

  motionPreference.addEventListener("change", requestUpdate);

  requestUpdate();
}

// ==========================================
// 13. INISIALISASI EFEK TAMBAHAN
// ==========================================

function initAdditionalEffects() {
  initGreetingParallax();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAdditionalEffects);
} else {
  initAdditionalEffects();
}

// ==========================================
// GALLERY CINEMATIC LIGHTBOX
// ==========================================

function initGalleryLightbox(container, originalItems) {
  const dialog = document.getElementById("gallery-lightbox");
  const image = document.getElementById("lightbox-image");
  const counter = document.getElementById("lightbox-counter");

  if (!dialog || !image || !counter) return;

  // Gunakan foto asli, bukan hasil duplikasi carousel
  const photos = originalItems
    .map((item) => item.querySelector("img"))
    .filter(Boolean)
    .map((img) => ({
      src: img.getAttribute("src"),
      alt: img.alt,
    }));

  if (!photos.length) return;

  let activeIndex = 0;
  let touchStartX = 0;

  function showPhoto(index) {
    activeIndex = (index + photos.length) % photos.length;

    image.src = photos[activeIndex].src;
    image.alt = photos[activeIndex].alt;

    counter.textContent = `${activeIndex + 1} / ${photos.length}`;

    // Ulangi animasi setiap berganti foto
    image.classList.remove("lightbox-photo-in");

    void image.offsetWidth;

    image.classList.add("lightbox-photo-in");
  }

  function openLightbox(item) {
    const img = item.querySelector("img");

    if (!img) return;

    const index = photos.findIndex(
      (photo) => photo.src === img.getAttribute("src"),
    );

    if (index === -1) return;

    showPhoto(index);

    if (!dialog.open) {
      dialog.showModal();

      document.documentElement.classList.add("wedding-modal-open");
    }
  }

  // Foto asli maupun duplikasi carousel bisa diklik
  container.addEventListener("click", (e) => {
    const item = e.target.closest(".gallery-item");

    if (item) openLightbox(item);
  });

  // Akses menggunakan keyboard
  originalItems.forEach((item) => {
    item.tabIndex = 0;
    item.setAttribute("role", "button");
    item.setAttribute(
      "aria-label",
      `Perbesar ${item.querySelector("img")?.alt || "foto"}`,
    );

    item.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(item);
      }
    });
  });

  // Tombol berikutnya
  document.getElementById("lightbox-next").addEventListener("click", () => {
    showPhoto(activeIndex + 1);
  });

  // Tombol sebelumnya
  document.getElementById("lightbox-prev").addEventListener("click", () => {
    showPhoto(activeIndex - 1);
  });

  // Tombol tutup
  document.getElementById("lightbox-close").addEventListener("click", () => {
    dialog.close();
  });

  // Klik area gelap untuk menutup
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });

  // Navigasi keyboard
  dialog.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") {
      showPhoto(activeIndex + 1);
    }

    if (e.key === "ArrowLeft") {
      showPhoto(activeIndex - 1);
    }
  });

  // Swipe pada mobile
  image.addEventListener(
    "touchstart",
    (e) => {
      touchStartX = e.changedTouches[0].clientX;
    },
    { passive: true },
  );

  image.addEventListener(
    "touchend",
    (e) => {
      const distance = e.changedTouches[0].clientX - touchStartX;

      if (distance > 50) {
        showPhoto(activeIndex - 1);
      }

      if (distance < -50) {
        showPhoto(activeIndex + 1);
      }
    },
    { passive: true },
  );

  // Aktifkan kembali scroll
  dialog.addEventListener("close", () => {
    document.documentElement.classList.remove("wedding-modal-open");
  });
}

// ==========================================
// ANIMATED SUCCESS ENVELOPE
// ==========================================

function showSuccessEnvelope(message) {
  const dialog = document.getElementById("success-envelope");

  const messageText = document.getElementById("envelope-message");

  const closeBtn = document.getElementById("envelope-close");

  if (!dialog || !messageText || !closeBtn) {
    alert(message);
    return;
  }

  messageText.textContent = message;

  closeBtn.onclick = () => dialog.close();

  dialog.onclose = () => {
    document.documentElement.classList.remove("wedding-modal-open");
  };

  if (!dialog.open) {
    dialog.showModal();

    document.documentElement.classList.add("wedding-modal-open");
  }
}
