/* ==========================================================================
   Teacher Car (تيتشر كار) — Official Website Interactive Controller
   Pure Vanilla JS | Zero External Dependencies | Accessible RTL | Safe DOM APIs
   ========================================================================== */

(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'teachercar_theme';

  var DEFAULT_RELEASE_META = {
    version: '1.0.0',
    fileName: 'TeacherCar_v1.0.0.apk',
    minAndroid: 'أندرويد 7.0 فأحدث',
    sizeLabel: '77.5 ميجابايت',
    downloadUrl: 'downloads/TeacherCar_v1.0.0.apk'
  };

  var currentReleaseMeta = Object.assign({}, DEFAULT_RELEASE_META);
  var heroThemeSetter = null;

  /* ------------------------------------------------------------------------
     1. Site Theme Controller (Strictly Light Default + Persistent Toggle)
     ------------------------------------------------------------------------ */
  function readSavedTheme() {
    try {
      return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
    } catch (err) {
      return 'light';
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch (err) {
      // Ignore storage quota or private-mode restriction cleanly
    }
  }

  function syncShowcaseScreensToTheme(theme) {
    document.querySelectorAll('[data-theme-sync="screen"]').forEach(function (group) {
      var targetBtn = group.querySelector('[data-variant-mode="' + theme + '"]');
      if (targetBtn && typeof targetBtn.click === 'function') {
        targetBtn.click();
      }
    });
  }

  function applyTheme(theme, options) {
    var normalized = theme === 'dark' ? 'dark' : 'light';
    var isDark = normalized === 'dark';
    var opts = options || {};

    document.documentElement.setAttribute('data-theme', normalized);

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#17191D' : '#F7F6F3');
    }

    var logoSrc = isDark ? 'assets/brand/logo_mark_dark.svg' : 'assets/brand/logo_mark_light.svg';
    document.querySelectorAll('[data-brand-logo]').forEach(function (img) {
      img.setAttribute('src', logoSrc);
    });

    var nextShortLabel = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
    var nextLongLabel = isDark ? 'التبديل إلى الوضع الفاتح' : 'التبديل إلى الوضع الداكن';

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', nextLongLabel);
    });

    document.querySelectorAll('[data-theme-label]').forEach(function (el) {
      el.textContent = nextShortLabel;
    });

    document.querySelectorAll('[data-theme-label-long]').forEach(function (el) {
      el.textContent = nextLongLabel;
    });

    if (opts.syncScreens) {
      if (typeof heroThemeSetter === 'function') {
        heroThemeSetter(normalized);
      }
      syncShowcaseScreensToTheme(normalized);
    }

    if (opts.announce) {
      var liveRegion = document.getElementById('theme-live-region');
      if (liveRegion) {
        liveRegion.textContent = isDark ? 'تم تفعيل الوضع الداكن.' : 'تم تفعيل الوضع الفاتح.';
      }
    }
  }

  function initTheme() {
    var initialTheme = readSavedTheme();
    applyTheme(initialTheme, { syncScreens: true, announce: false });

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
        var next = current === 'dark' ? 'light' : 'dark';
        saveTheme(next);
        applyTheme(next, { syncScreens: true, announce: true });
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = document.getElementById('site-header');
    var toggleBtn = document.getElementById('nav-toggle');
    var drawer = document.getElementById('mobile-drawer');
    var iconMenu = document.getElementById('nav-icon-menu');
    var iconClose = document.getElementById('nav-icon-close');

    if (header) {
      var onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (!toggleBtn || !drawer) return;

    function setDrawerOpen(isOpen) {
      drawer.classList.toggle('is-open', isOpen);
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      toggleBtn.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
      if (iconMenu) iconMenu.style.display = isOpen ? 'none' : 'block';
      if (iconClose) iconClose.style.display = isOpen ? 'block' : 'none';
    }

    toggleBtn.addEventListener('click', function () {
      setDrawerOpen(!drawer.classList.contains('is-open'));
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setDrawerOpen(false);
      });
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        toggleBtn.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Live Release Metadata Hydration (downloads/release-meta.json)
     ------------------------------------------------------------------------ */
  function resolveSameOriginDownloadUrl(meta) {
    var fileName = meta.fileName || DEFAULT_RELEASE_META.fileName;
    var candidate = typeof meta.downloadUrl === 'string' ? meta.downloadUrl.trim() : '';
    if (candidate && !/^https?:\/\//i.test(candidate) && candidate.indexOf('//') !== 0) {
      return candidate;
    }
    return 'downloads/' + fileName;
  }

  function applyReleaseMeta(meta) {
    currentReleaseMeta = Object.assign({}, DEFAULT_RELEASE_META, meta || {});
    var versionDisplay = 'v' + String(currentReleaseMeta.version || DEFAULT_RELEASE_META.version).replace(/^v/i, '');
    var apkHref = resolveSameOriginDownloadUrl(currentReleaseMeta);

    document.querySelectorAll('[data-meta="version"]').forEach(function (el) {
      el.textContent = versionDisplay;
    });

    document.querySelectorAll('[data-meta="fileName"]').forEach(function (el) {
      el.textContent = currentReleaseMeta.fileName;
    });

    document.querySelectorAll('[data-meta="sizeLabel"]').forEach(function (el) {
      el.textContent = currentReleaseMeta.sizeLabel;
    });

    document.querySelectorAll('[data-meta="minAndroid"]').forEach(function (el) {
      el.textContent = currentReleaseMeta.minAndroid;
    });

    document.querySelectorAll('[data-apk-link]').forEach(function (link) {
      link.setAttribute('href', apkHref);
      link.setAttribute('download', currentReleaseMeta.fileName);
    });
  }

  function loadReleaseMeta() {
    applyReleaseMeta(DEFAULT_RELEASE_META);

    if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
      return;
    }

    window
      .fetch('downloads/release-meta.json', { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) return null;
        return res.json();
      })
      .then(function (data) {
        if (data && typeof data === 'object') {
          applyReleaseMeta(data);
        }
      })
      .catch(function () {
        // Keep clean defaults silently if metadata file is temporarily unavailable
      });
  }

  /* ------------------------------------------------------------------------
     4. Hero Android Device Stage Switcher (Defaults Strictly to Light Screen)
     ------------------------------------------------------------------------ */
  function initHeroStage() {
    var img = document.getElementById('hero-device-img');
    var zoomBtn = document.getElementById('hero-device-zoom');
    var screenBtns = document.querySelectorAll('[data-hero-screen]');
    var themeBtn = document.getElementById('hero-theme-toggle');
    var themeLabel = document.getElementById('hero-theme-label');
    var moonIcon = document.getElementById('hero-stage-icon-moon');
    var sunIcon = document.getElementById('hero-stage-icon-sun');

    if (!img || !screenBtns.length) return;

    var screens = {
      dashboard: {
        light: 'assets/screens/dashboard-light.png',
        dark: 'assets/screens/dashboard-dark.png',
        captionLight: 'لوحة معرض السيارات الرئيسية — الوضع الفاتح',
        captionDark: 'لوحة معرض السيارات الرئيسية — الوضع الداكن'
      },
      carFile: {
        light: 'assets/screens/car-file-light.png',
        dark: 'assets/screens/car-file-dark.png',
        captionLight: 'ملف السيارة وتفاصيل رأس المال والشراكة — الوضع الفاتح',
        captionDark: 'ملف السيارة وتفاصيل رأس المال والشراكة — الوضع الداكن'
      },
      employee: {
        light: 'assets/screens/employee-car-light.png',
        dark: 'assets/screens/employee-car-dark.png',
        captionLight: 'واجهة الموظف بعزل مالي تام — الوضع الفاتح',
        captionDark: 'واجهة الموظف بعزل مالي تام — الوضع الداكن'
      }
    };

    var activeKey = 'dashboard';
    var activeTheme = 'light';

    function renderHeroScreen() {
      var item = screens[activeKey] || screens.dashboard;
      var isDarkScreen = activeTheme === 'dark';
      var src = isDarkScreen ? item.dark : item.light;
      var caption = isDarkScreen ? item.captionDark : item.captionLight;

      img.setAttribute('src', src);
      img.setAttribute('alt', caption);
      if (zoomBtn) {
        zoomBtn.setAttribute('data-lightbox-src', src);
        zoomBtn.setAttribute('data-lightbox-caption', caption);
      }

      screenBtns.forEach(function (btn) {
        var isCurrent = btn.getAttribute('data-hero-screen') === activeKey;
        btn.classList.toggle('is-active', isCurrent);
        btn.setAttribute('aria-pressed', String(isCurrent));
      });

      if (themeLabel) {
        themeLabel.textContent = isDarkScreen ? 'الوضع الفاتح' : 'الوضع الداكن';
      }
      if (moonIcon) {
        moonIcon.style.display = isDarkScreen ? 'none' : 'block';
      }
      if (sunIcon) {
        sunIcon.style.display = isDarkScreen ? 'block' : 'none';
      }
      if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(isDarkScreen));
      }
    }

    heroThemeSetter = function (nextTheme) {
      activeTheme = nextTheme === 'dark' ? 'dark' : 'light';
      renderHeroScreen();
    };

    screenBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeKey = btn.getAttribute('data-hero-screen') || 'dashboard';
        renderHeroScreen();
      });
    });

    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        activeTheme = activeTheme === 'dark' ? 'light' : 'dark';
        renderHeroScreen();
      });
    }

    renderHeroScreen();
  }

  /* ------------------------------------------------------------------------
     5. Interactive Showcase Gallery Tabs & Variant Toggles
     ------------------------------------------------------------------------ */
  function initShowcase() {
    var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"][data-showcase-tab]'));
    var panels = Array.prototype.slice.call(document.querySelectorAll('[role="tabpanel"][data-showcase-panel]'));

    if (!tabs.length || !panels.length) return;

    function activateTab(tabId, focusTab) {
      tabs.forEach(function (tab) {
        var selected = tab.getAttribute('data-showcase-tab') === tabId;
        tab.setAttribute('aria-selected', String(selected));
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        if (selected && focusTab) tab.focus();
      });

      panels.forEach(function (panel) {
        var match = panel.getAttribute('data-showcase-panel') === tabId;
        panel.classList.toggle('is-active', match);
        if (match) panel.removeAttribute('hidden');
        else panel.setAttribute('hidden', '');
      });
    }

    tabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab.getAttribute('data-showcase-tab'), false);
      });

      tab.addEventListener('keydown', function (e) {
        var nextIndex = null;
        // RTL keyboard navigation: ArrowLeft advances forward, ArrowRight goes backward
        if (e.key === 'ArrowLeft') {
          nextIndex = (index + 1) % tabs.length;
        } else if (e.key === 'ArrowRight') {
          nextIndex = (index - 1 + tabs.length) % tabs.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = tabs.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(tabs[nextIndex].getAttribute('data-showcase-tab'), true);
        }
      });
    });

    // Sub-variant switches inside panels (e.g. Light/Dark screen or Contract Page 1/Page 2)
    document.querySelectorAll('[data-variant-group]').forEach(function (group) {
      var targetImgId = group.getAttribute('data-variant-target');
      var targetZoomId = group.getAttribute('data-variant-zoom');
      var targetImg = targetImgId ? document.getElementById(targetImgId) : null;
      var targetZoom = targetZoomId ? document.getElementById(targetZoomId) : null;
      var buttons = group.querySelectorAll('[data-variant-src]');

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var newSrc = btn.getAttribute('data-variant-src');
          var newCaption = btn.getAttribute('data-variant-caption') || '';
          if (targetImg && newSrc) {
            targetImg.setAttribute('src', newSrc);
            if (newCaption) targetImg.setAttribute('alt', newCaption);
          }
          if (targetZoom && newSrc) {
            targetZoom.setAttribute('data-lightbox-src', newSrc);
            if (newCaption) targetZoom.setAttribute('data-lightbox-caption', newCaption);
          }
          buttons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', String(active));
          });
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Accessible RTL Lightbox Modal
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var modal = document.getElementById('lightbox');
    var img = document.getElementById('lightbox-img');
    var caption = document.getElementById('lightbox-caption');
    var closeBtn = document.getElementById('lightbox-close');

    if (!modal || !img || !closeBtn) return;

    var lastFocused = null;

    function openLightbox(src, title, triggerEl) {
      if (!src) return;
      lastFocused = triggerEl || document.activeElement;
      img.setAttribute('src', src);
      img.setAttribute('alt', title || 'معاينة مكبّرة');
      if (caption) caption.textContent = title || 'معاينة مكبّرة';

      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('modal-open');
      closeBtn.focus();
    }

    function closeLightbox() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('modal-open');
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('[data-lightbox-src]');
      if (!trigger) return;
      e.preventDefault();
      var src = trigger.getAttribute('data-lightbox-src');
      var title = trigger.getAttribute('data-lightbox-caption');
      openLightbox(src, title, trigger);
    });

    closeBtn.addEventListener('click', closeLightbox);

    modal.addEventListener('click', function (e) {
      if (e.target === modal) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. Executive FAQ Accordion
     ------------------------------------------------------------------------ */
  function initFaq() {
    var items = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
    if (!items.length) return;

    items.forEach(function (item) {
      var trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function () {
        var wasOpen = item.classList.contains('is-open');

        items.forEach(function (other) {
          other.classList.remove('is-open');
          var otherBtn = other.querySelector('.faq-trigger');
          if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        });

        if (!wasOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Bootstrap (Order ensures Hero & Showcase initialize before Theme sync)
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    loadReleaseMeta();
    initHeroStage();
    initShowcase();
    initTheme();
    initLightbox();
    initFaq();
  });
})();
