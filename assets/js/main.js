/* ==========================================================================
   Teacher Car (تيتشر كار) — Official Website Interactive Controller
   Pure Vanilla JS | Zero External Dependencies | Accessible RTL
   ========================================================================== */

(function () {
  'use strict';

  var DEFAULT_RELEASE_META = {
    version: '1.0.0',
    fileName: 'TeacherCar_v1.0.0.apk',
    minAndroid: 'Android 7.0+ (API 24)',
    sizeLabel: '77.4 ميجابايت',
    sha256: '80a260e6ac5b63f600cd6ea666a82b86cb805d4b4a3cb0d092f019bcdfab3e4b',
    downloadUrl: 'https://github.com/albitardani-commits/teacher-car/releases/download/v1.0.0/TeacherCar_v1.0.0.apk'
  };

  var currentReleaseMeta = Object.assign({}, DEFAULT_RELEASE_META);

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Drawer
     ------------------------------------------------------------------------ */
  function initHeader() {
    var header = document.getElementById('site-header');
    var toggleBtn = document.getElementById('nav-toggle');
    var drawer = document.getElementById('mobile-drawer');
    var iconMenu = document.getElementById('nav-icon-menu');
    var iconClose = document.getElementById('nav-icon-close');

    if (header) {
      var onScroll = function () {
        if (window.scrollY > 12) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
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
      var open = !drawer.classList.contains('is-open');
      setDrawerOpen(open);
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
     2. Live Release Metadata Hydration (downloads/release-meta.json)
     ------------------------------------------------------------------------ */
  function applyReleaseMeta(meta) {
    currentReleaseMeta = Object.assign({}, DEFAULT_RELEASE_META, meta || {});
    var versionDisplay = 'v' + currentReleaseMeta.version;
    var apkHref = currentReleaseMeta.downloadUrl || ('downloads/' + currentReleaseMeta.fileName);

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

    document.querySelectorAll('[data-meta="sha256"]').forEach(function (el) {
      el.textContent = currentReleaseMeta.sha256;
      el.setAttribute('title', currentReleaseMeta.sha256);
    });

    document.querySelectorAll('[data-apk-link]').forEach(function (link) {
      link.setAttribute('href', apkHref);
      link.setAttribute('download', currentReleaseMeta.fileName);
    });
  }

  function loadReleaseMeta() {
    applyReleaseMeta(DEFAULT_RELEASE_META);

    // Skip fetch when inspected directly via file:// to avoid browser CORS console noise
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
     3. Copy SHA-256 Buttons
     ------------------------------------------------------------------------ */
  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement('textarea');
        area.value = text;
        area.setAttribute('readonly', '');
        area.style.position = 'fixed';
        area.style.opacity = '0';
        area.style.pointerEvents = 'none';
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(area);
        if (ok) resolve();
        else reject(new Error('copy_failed'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function initCopyButtons() {
    var liveRegion = document.getElementById('copy-live-region');

    document.querySelectorAll('[data-copy-sha]').forEach(function (btn) {
      var labelSpan = btn.querySelector('[data-copy-label]');
      var defaultLabel = labelSpan ? labelSpan.textContent : 'نسخ';
      var resetTimer = null;

      btn.addEventListener('click', function () {
        var sha = currentReleaseMeta.sha256 || DEFAULT_RELEASE_META.sha256;
        copyTextToClipboard(sha)
          .then(function () {
            btn.classList.add('is-copied');
            if (labelSpan) labelSpan.textContent = 'تم النسخ';
            if (liveRegion) liveRegion.textContent = 'تم نسخ بصمة التحقق إلى الحافظة.';
            if (resetTimer) window.clearTimeout(resetTimer);
            resetTimer = window.setTimeout(function () {
              btn.classList.remove('is-copied');
              if (labelSpan) labelSpan.textContent = defaultLabel;
            }, 2200);
          })
          .catch(function () {
            if (liveRegion) liveRegion.textContent = 'تعذّر النسخ التلقائي؛ يمكنك تحديد النص ونسخه يدوياً.';
          });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Hero Android Device Stage Switcher (Screen + Dark/Light Mode)
     ------------------------------------------------------------------------ */
  function initHeroStage() {
    var img = document.getElementById('hero-device-img');
    var zoomBtn = document.getElementById('hero-device-zoom');
    var screenBtns = document.querySelectorAll('[data-hero-screen]');
    var themeBtn = document.getElementById('hero-theme-toggle');
    var themeLabel = document.getElementById('hero-theme-label');

    if (!img || !screenBtns.length) return;

    var screens = {
      dashboard: {
        dark: 'assets/screens/dashboard-dark.png',
        light: 'assets/screens/dashboard-light.png',
        captionDark: 'لوحة معرض السيارات الرئيسية — الوضع الداكن',
        captionLight: 'لوحة معرض السيارات الرئيسية — الوضع الفاتح'
      },
      carFile: {
        dark: 'assets/screens/car-file-dark.png',
        light: 'assets/screens/car-file-light.png',
        captionDark: 'ملف السيارة وتفاصيل رأس المال والشراكة — الوضع الداكن',
        captionLight: 'ملف السيارة وتفاصيل رأس المال والشراكة — الوضع الفاتح'
      },
      employee: {
        dark: 'assets/screens/employee-car-dark.png',
        light: 'assets/screens/employee-car-light.png',
        captionDark: 'واجهة الموظف بعزل مالي تام — الوضع الداكن',
        captionLight: 'واجهة الموظف بعزل مالي تام — الوضع الفاتح'
      }
    };

    var activeKey = 'dashboard';
    var activeTheme = 'dark';

    function renderHeroScreen() {
      var item = screens[activeKey] || screens.dashboard;
      var src = activeTheme === 'dark' ? item.dark : item.light;
      var caption = activeTheme === 'dark' ? item.captionDark : item.captionLight;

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
        themeLabel.textContent = activeTheme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن';
      }
      if (themeBtn) {
        themeBtn.setAttribute('aria-pressed', String(activeTheme === 'light'));
      }
    }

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
     Bootstrap
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', function () {
    initHeader();
    loadReleaseMeta();
    initCopyButtons();
    initHeroStage();
    initShowcase();
    initLightbox();
    initFaq();
  });
})();
