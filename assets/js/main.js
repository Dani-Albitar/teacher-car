/* ==========================================================================
   Teacher Car (تيتشر كار) v2.2 — Official Website Interactive Controller
   Pure Vanilla JS | Zero External Dependencies | Accessible RTL | Safe DOM APIs
   Dual-Platform Hydration (Android APK + Windows 10/11 64-bit EXE)
   ========================================================================== */

(function () {
  'use strict';

  var THEME_STORAGE_KEY = 'teachercar_theme';

  var DEFAULT_RELEASE_META = {
    version: '2.2.1',
    apkUrl: 'downloads/TeacherCar_v2.2.1.apk',
    apkSizeLabel: 'حزمة رسمية مباشرة',
    fileName: 'TeacherCar_v2.2.1.apk',
    sizeLabel: 'حزمة رسمية مباشرة',
    minAndroid: 'أندرويد 8+',
    android: {
      filename: 'TeacherCar_v2.2.1.apk',
      url: 'downloads/TeacherCar_v2.2.1.apk',
      sizeLabel: 'حزمة رسمية مباشرة',
      minOs: 'أندرويد 8+',
      badge: 'الإصدار 2.2.1 · يعمل أونلاين وأوفلاين · أندرويد 8+'
    },
    windows: {
      available: true,
      unavailableLabel: 'نسخة ويندوز — اطلب رابط التثبيت المباشر',
      filename: 'TeacherCar_Setup_v2.2.1.exe',
      url: 'downloads/TeacherCar_Setup_v2.2.1.exe',
      sizeLabel: 'حزمة رسمية مباشرة',
      minOs: 'ويندوز 10 / 11 (64-bit)',
      badge: 'الإصدار 2.2.1 · ويندوز 10 / 11 (64-bit) · تخزين تلقائي على القرص D'
    }
  };

  var WHATSAPP_SUPPORT_URL = 'https://wa.me/963997804468';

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
     3. Dual-Platform Release Metadata Hydration (downloads/release-meta.json)
     ------------------------------------------------------------------------ */
  function sanitizeText(value, fallback) {
    if (typeof value !== 'string') return fallback;
    var trimmed = value.trim();
    if (!trimmed || trimmed === '...' || trimmed === 'TBD' || trimmed === 'N/A') {
      return fallback;
    }
    return trimmed;
  }

  var LTR_TOKEN_PATTERN =
    /\+\d[\d\s-]{6,}\d|\(\d+-bit\)|\((?:APK|EXE|SmartScreen|PDF)\)|\b[A-Za-z]:\\|\b\d+(?:\.\d+)?\s*(?:MB|GB|KB)\b|\b\d+(?:\.\d+)?\s*mm(?:\s*\/\s*\d+(?:\.\d+)?\s*mm)?(?![A-Za-z0-9_]|\.[A-Za-z0-9_])|\b\d+\s*[×xX]\s*\d+(?![A-Za-z0-9_]|\.[A-Za-z0-9_])|(^|[^\w./-])(v?\d+(?:\.\d+){1,2}\+?)(?![A-Za-z0-9_+-]|[./][A-Za-z0-9_]|\s*(?:MB|GB|KB|mm)\b|\s*[×xX]\s*\d)|\b\d+\s*\/\s*\d+\b|\b\d+\+(?![A-Za-z0-9_])|\b\d+-bit\b|\b(?:APK|EXE|SmartScreen|A4|PDF|QR)\b|(القرص\s+)([A-Z])(?![A-Za-z0-9_:\\])/g;

  /* Isolate LTR tokens (e.g. (64-bit), (APK), (EXE), (SmartScreen), v2.2.1,
     7.0+, 78.7 MB, 80mm, 1080×1080, 10/11, 8+/24+, D:\, drive letter D,
     +963 997 804 468) with Unicode LRI/PDI so RTL hydration & clipboard copy
     never reorder tokens. Version tokens are anchored away from filenames. */
  function isolateLtrTokens(text) {
    if (typeof text !== 'string' || !text) return text;
    if (text.indexOf('\u2066') !== -1) return text;
    LTR_TOKEN_PATTERN.lastIndex = 0;
    return text.replace(LTR_TOKEN_PATTERN, function (match, verPrefix, verToken, drivePrefix, driveLetter) {
      if (verToken) {
        return (verPrefix || '') + '\u2066' + verToken + '\u2069';
      }
      if (drivePrefix && driveLetter) {
        return drivePrefix + '\u2066' + driveLetter + '\u2069';
      }
      return '\u2066' + match + '\u2069';
    });
  }

  /* Safe DOM BiDi hydration: preserves/rebuilds <span class="ltr-iso"> nodes
     for mixed Arabic + LTR metadata strings without using innerHTML. */
  function renderBiDiText(el, value) {
    var raw = typeof value === 'string' ? value : '';
    if (!raw) {
      el.textContent = '';
      return;
    }

    if (el.classList.contains('ltr-iso')) {
      el.textContent = raw.replace(/[\u2066\u2069]/g, '');
      return;
    }

    var clean = raw.replace(/[\u2066\u2069]/g, '');
    var frag = document.createDocumentFragment();
    var lastIndex = 0;
    var match;

    LTR_TOKEN_PATTERN.lastIndex = 0;
    while ((match = LTR_TOKEN_PATTERN.exec(clean)) !== null) {
      var tokenStart = match.index;
      var tokenText = match[0];

      if (match[2]) {
        tokenStart += (match[1] || '').length;
        tokenText = match[2];
      } else if (match[3] && match[4]) {
        tokenStart += match[3].length;
        tokenText = match[4];
      }

      if (tokenStart > lastIndex) {
        frag.appendChild(document.createTextNode(clean.slice(lastIndex, tokenStart)));
      }

      var isoSpan = document.createElement('span');
      isoSpan.className = 'ltr-iso';
      isoSpan.textContent = '\u2066' + tokenText + '\u2069';
      frag.appendChild(isoSpan);

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < clean.length) {
      frag.appendChild(document.createTextNode(clean.slice(lastIndex)));
    }

    el.textContent = '';
    el.appendChild(frag);
  }

  function resolveSameOriginUrl(candidateUrl, fallbackFileName) {
    var candidate = typeof candidateUrl === 'string' ? candidateUrl.trim() : '';
    if (
      candidate &&
      !/^https?:\/\//i.test(candidate) &&
      candidate.indexOf('//') !== 0 &&
      candidate.indexOf('..') === -1 &&
      candidate.indexOf('downloads/') === 0
    ) {
      return candidate;
    }
    return 'downloads/' + fallbackFileName;
  }

  function normalizeReleaseMeta(raw) {
    var source = raw && typeof raw === 'object' ? raw : {};
    var versionNum = sanitizeText(source.version, DEFAULT_RELEASE_META.version).replace(/^v/i, '');

    var rawAndroid = source.android && typeof source.android === 'object' ? source.android : {};
    var rawWindows = source.windows && typeof source.windows === 'object' ? source.windows : {};

    var androidFile = sanitizeText(
      rawAndroid.filename || rawAndroid.fileName || source.fileName,
      DEFAULT_RELEASE_META.android.filename
    );
    var androidUrl = resolveSameOriginUrl(
      rawAndroid.url || rawAndroid.downloadUrl || source.apkUrl || source.downloadUrl,
      androidFile
    );
    var androidSize = sanitizeText(
      rawAndroid.sizeLabel || source.apkSizeLabel || source.sizeLabel,
      DEFAULT_RELEASE_META.android.sizeLabel
    );
    var androidMinOs = sanitizeText(
      rawAndroid.minOs || source.minAndroid,
      DEFAULT_RELEASE_META.android.minOs
    );
    var androidBadge = sanitizeText(
      rawAndroid.badge,
      'الإصدار ' + versionNum + ' · يعمل أونلاين وأوفلاين · ' + androidMinOs
    );

    var windowsAvailable = rawWindows.available !== false;
    var windowsUnavailableLabel = sanitizeText(
      rawWindows.unavailableLabel,
      DEFAULT_RELEASE_META.windows.unavailableLabel
    );
    var windowsFile = sanitizeText(
      rawWindows.filename || rawWindows.fileName,
      DEFAULT_RELEASE_META.windows.filename
    );
    var windowsUrl = resolveSameOriginUrl(
      rawWindows.url || rawWindows.downloadUrl,
      windowsFile
    );
    var windowsSize = sanitizeText(
      rawWindows.sizeLabel,
      DEFAULT_RELEASE_META.windows.sizeLabel
    );
    var windowsMinOs = sanitizeText(
      rawWindows.minOs,
      DEFAULT_RELEASE_META.windows.minOs
    );
    var windowsBadge = sanitizeText(
      rawWindows.badge,
      'الإصدار ' + versionNum + ' · ' + windowsMinOs + ' · تخزين تلقائي على القرص D'
    );

    return {
      versionNum: versionNum,
      versionDisplay: 'v' + versionNum,
      android: {
        filename: androidFile,
        url: androidUrl,
        sizeLabel: androidSize,
        minOs: androidMinOs,
        badge: androidBadge
      },
      windows: {
        available: windowsAvailable,
        unavailableLabel: windowsUnavailableLabel,
        filename: windowsFile,
        url: windowsUrl,
        sizeLabel: windowsSize,
        minOs: windowsMinOs,
        badge: windowsBadge
      }
    };
  }

  function setMetaText(key, value) {
    var plain = typeof value === 'string' ? value : '';
    var isolated = null;
    document.querySelectorAll('[data-meta="' + key + '"]').forEach(function (el) {
      if (el.classList.contains('ltr-iso')) {
        el.textContent = plain.replace(/[\u2066\u2069]/g, '');
        return;
      }
      if (isolated === null) {
        isolated = isolateLtrTokens(plain);
      }
      renderBiDiText(el, isolated);
    });
  }

  function applyReleaseMeta(rawMeta) {
    var meta = normalizeReleaseMeta(rawMeta);

    setMetaText('version', meta.versionDisplay);
    setMetaText('versionNum', meta.versionNum);

    setMetaText('android.filename', meta.android.filename);
    setMetaText('android.sizeLabel', meta.android.sizeLabel);
    setMetaText('android.minOs', meta.android.minOs);
    setMetaText('android.badge', meta.android.badge);

    setMetaText('windows.filename', meta.windows.filename);
    setMetaText('windows.sizeLabel', meta.windows.sizeLabel);
    setMetaText('windows.minOs', meta.windows.minOs);
    setMetaText('windows.badge', meta.windows.badge);

    // Backwards-compatible selectors
    setMetaText('fileName', meta.android.filename);
    setMetaText('sizeLabel', meta.android.sizeLabel);
    setMetaText('minAndroid', meta.android.minOs);

    document.querySelectorAll('[data-apk-link]').forEach(function (link) {
      link.setAttribute('href', meta.android.url);
      link.setAttribute('download', meta.android.filename);
    });

    document.querySelectorAll('[data-win-link]').forEach(function (link) {
      var defaultLabel = link.querySelector('[data-win-label-default]');
      var unavailableLabel = link.querySelector('[data-win-label-unavailable]');

      if (meta.windows.available) {
        link.setAttribute('href', meta.windows.url);
        link.setAttribute('download', meta.windows.filename);
        link.removeAttribute('target');
        link.removeAttribute('rel');
        link.removeAttribute('data-win-unavailable');
        if (defaultLabel) defaultLabel.removeAttribute('hidden');
        if (unavailableLabel) unavailableLabel.setAttribute('hidden', '');
      } else {
        link.removeAttribute('download');
        link.setAttribute('href', WHATSAPP_SUPPORT_URL);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.setAttribute('data-win-unavailable', 'true');
        if (defaultLabel) defaultLabel.setAttribute('hidden', '');
        if (unavailableLabel) {
          renderBiDiText(unavailableLabel, isolateLtrTokens(meta.windows.unavailableLabel));
          unavailableLabel.removeAttribute('hidden');
        }
      }
    });
  }

  function loadReleaseMeta() {
    applyReleaseMeta(DEFAULT_RELEASE_META);

    if (window.location.protocol === 'file:' || typeof window.fetch !== 'function') {
      return;
    }

    window
      .fetch('downloads/release-meta.json?v=2.2.1', { cache: 'no-store' })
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
     4. Smart Visitor Platform Highlight (Android vs Windows)
     ------------------------------------------------------------------------ */
  function detectVisitorPlatform() {
    var ua = (window.navigator && window.navigator.userAgent) || '';
    var platform = '';
    if (window.navigator && window.navigator.userAgentData && window.navigator.userAgentData.platform) {
      platform = String(window.navigator.userAgentData.platform);
    } else if (window.navigator && window.navigator.platform) {
      platform = String(window.navigator.platform);
    }

    var combined = (ua + ' ' + platform).toLowerCase();
    if (combined.indexOf('android') !== -1) {
      return 'android';
    }
    if (combined.indexOf('win') !== -1) {
      return 'windows';
    }
    return null;
  }

  function initPlatformHighlight() {
    var detected = detectVisitorPlatform();
    if (!detected) return;

    document.documentElement.setAttribute('data-detected-os', detected);

    document.querySelectorAll('[data-platform-cta="' + detected + '"]').forEach(function (el) {
      el.classList.add('is-recommended');
    });

    document.querySelectorAll('[data-platform-card="' + detected + '"]').forEach(function (el) {
      el.classList.add('is-recommended');
    });

    document.querySelectorAll('[data-platform-rec="' + detected + '"]').forEach(function (badge) {
      badge.removeAttribute('hidden');
    });
  }

  /* ------------------------------------------------------------------------
     5. Hero Android Device Stage Switcher (Defaults Strictly to Light Screen)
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
     6. Interactive Showcase Gallery Tabs & Variant Toggles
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
     7. Accessible RTL Lightbox Modal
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
      if (caption) renderBiDiText(caption, isolateLtrTokens(title || 'معاينة مكبّرة'));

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
     8. Executive FAQ Accordion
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
    initPlatformHighlight();
    initHeroStage();
    initShowcase();
    initTheme();
    initLightbox();
    initFaq();
  });
})();
