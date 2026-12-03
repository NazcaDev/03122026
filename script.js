/**
 * Bizim Aralığımız — Etkileşim ve Canlı Zaman Betiği
 * Saf JavaScript (harici kütüphane veya harici API yoktur).
 */

(function () {
  'use strict';

  /* ========================================================================
     Sabit Tarih ve Saat Dilimi Değişkenleri (Europe/Istanbul, UTC+3)
     ======================================================================== */
  const START_DATE_ISO = '2026-10-03T00:00:00+03:00';
  const TARGET_DATE_ISO = '2027-02-05T00:00:00+03:00';
  const TIME_ZONE = 'Europe/Istanbul';

  const START_TIMESTAMP = Date.parse(START_DATE_ISO);
  const TARGET_TIMESTAMP = Date.parse(TARGET_DATE_ISO);
  const MS_PER_SECOND = 1000;
  const MS_PER_MINUTE = 60 * MS_PER_SECOND;
  const MS_PER_HOUR = 60 * MS_PER_MINUTE;
  const MS_PER_DAY = 24 * MS_PER_HOUR;

  const THEME_STORAGE_KEY = 'bizim-araligimiz-theme';

  /* ========================================================================
     Yardımcı Fonksiyonlar
     ======================================================================== */

  function padTwo(value) {
    return String(value).padStart(2, '0');
  }

  /**
   * Verilen Date nesnesinin Europe/Istanbul saat dilimindeki takvim gününü
   * UTC gece yarısı zaman damgası olarak döndürür.
   */
  function getIstanbulCalendarDayUtcMs(date) {
    try {
      const formatter = new Intl.DateTimeFormat('en-CA', {
        timeZone: TIME_ZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      });
      const parts = formatter.formatToParts(date);
      const year = Number(parts.find((p) => p.type === 'year')?.value);
      const month = Number(parts.find((p) => p.type === 'month')?.value);
      const day = Number(parts.find((p) => p.type === 'day')?.value);
      if (year && month && day) {
        return Date.UTC(year, month - 1, day);
      }
    } catch (_error) {
      // Intl desteği sınırlıysa UTC+3 ofsetine geri dön
    }
    const istanbulMs = date.getTime() + 3 * MS_PER_HOUR;
    const shifted = new Date(istanbulMs);
    return Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate()
    );
  }

  const START_DAY_UTC_MS = getIstanbulCalendarDayUtcMs(
    new Date(START_TIMESTAMP)
  );

  /* ========================================================================
     Canlı Gün Sayacı ve 5 Şubat Geri Sayımı (Her Saniye Güncellenir)
     ======================================================================== */

  function initTimePanel() {
    const elapsedEl = document.getElementById('elapsed-days-value');
    const countdownGridEl = document.getElementById('countdown-grid');
    const countdownDoneEl = document.getElementById('countdown-done');
    const daysEl = document.getElementById('cd-days');
    const hoursEl = document.getElementById('cd-hours');
    const minutesEl = document.getElementById('cd-minutes');
    const secondsEl = document.getElementById('cd-seconds');
    const reunionEchoEl = document.getElementById('reunion-echo');

    function updateTimers() {
      const now = new Date();
      const nowMs = now.getTime();

      // 1) 3 Ekim 2026'dan bugüne geçen gün sayısı (Europe/Istanbul)
      const todayIstanbulUtcMs = getIstanbulCalendarDayUtcMs(now);
      const rawElapsedDays = Math.floor(
        (todayIstanbulUtcMs - START_DAY_UTC_MS) / MS_PER_DAY
      );
      const elapsedDays = Math.max(0, rawElapsedDays);

      if (elapsedEl) {
        elapsedEl.textContent = `${elapsedDays} gün`;
      }

      // 2) 5 Şubat 2027 00:00 (+03:00) geri sayımı
      const remainingMs = TARGET_TIMESTAMP - nowMs;

      if (remainingMs <= 0) {
        if (countdownGridEl) {
          countdownGridEl.hidden = true;
        }
        if (countdownDoneEl) {
          countdownDoneEl.hidden = false;
          countdownDoneEl.textContent = 'Kavuştuk! 🎉';
        }
        if (reunionEchoEl) {
          reunionEchoEl.textContent = '5 Şubat 2027 · Kavuştuk! 🎉';
        }
        return;
      }

      const days = Math.floor(remainingMs / MS_PER_DAY);
      const hours = Math.floor((remainingMs % MS_PER_DAY) / MS_PER_HOUR);
      const minutes = Math.floor((remainingMs % MS_PER_HOUR) / MS_PER_MINUTE);
      const seconds = Math.floor((remainingMs % MS_PER_MINUTE) / MS_PER_SECOND);

      if (countdownGridEl) {
        countdownGridEl.hidden = false;
      }
      if (countdownDoneEl) {
        countdownDoneEl.hidden = true;
      }

      if (daysEl) daysEl.textContent = String(days);
      if (hoursEl) hoursEl.textContent = padTwo(hours);
      if (minutesEl) minutesEl.textContent = padTwo(minutes);
      if (secondsEl) secondsEl.textContent = padTwo(seconds);

      if (reunionEchoEl) {
        reunionEchoEl.textContent = `5 Şubat 2027’ye kalan: ${days} gün, ${padTwo(
          hours
        )} saat, ${padTwo(minutes)} dakika, ${padTwo(seconds)} saniye`;
      }
    }

    updateTimers();
    window.setInterval(updateTimers, 1000);
  }

  /* ========================================================================
     Tema Değiştirici (Gece Mavisi / Açık Krem)
     ======================================================================== */

  function initThemeToggle() {
    const htmlEl = document.documentElement;
    const toggleBtn = document.getElementById('theme-toggle');
    const toggleText = document.getElementById('theme-toggle-text');
    const metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(theme, persist) {
      const normalized = theme === 'light' ? 'light' : 'dark';
      htmlEl.setAttribute('data-theme', normalized);

      if (metaTheme) {
        metaTheme.setAttribute(
          'content',
          normalized === 'light' ? '#f8f4ec' : '#0a1220'
        );
      }

      if (toggleBtn) {
        const isLight = normalized === 'light';
        toggleBtn.setAttribute('aria-pressed', String(isLight));
        toggleBtn.setAttribute(
          'aria-label',
          isLight ? 'Gece mavisi temaya geç' : 'Açık krem temaya geç'
        );
      }

      if (toggleText) {
        toggleText.textContent = normalized === 'light' ? 'Gece' : 'Krem';
      }

      if (persist) {
        try {
          window.localStorage.setItem(THEME_STORAGE_KEY, normalized);
        } catch (_error) {
          // Depolama izni yoksa sessizce devam et
        }
      }
    }

    // Kayıtlı tercih varsa uygula, yoksa gece mavisi ile başla
    let initialTheme = 'dark';
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === 'light' || saved === 'dark') {
        initialTheme = saved;
      }
    } catch (_error) {
      initialTheme = 'dark';
    }

    applyTheme(initialTheme, false);

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        const current = htmlEl.getAttribute('data-theme');
        applyTheme(current === 'light' ? 'dark' : 'light', true);
      });
    }
  }

  /* ========================================================================
     Kaydırma ile Fade-In Animasyon Mantığı ve Erişilebilirlik Kontrolü
     ======================================================================== */

  function initStoryNavigation() {
    document.documentElement.classList.add('js-ready');

    const screens = Array.from(document.querySelectorAll('.screen'));
    const dots = Array.from(document.querySelectorAll('.progress-dot'));
    const totalScreens = screens.length;
    let activeIndex = 0;

    // 'prefers-reduced-motion' medya sorgusu (canlı değişiklikleri de dinler)
    const reducedMotionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    function isReducedMotionActive() {
      return Boolean(reducedMotionQuery && reducedMotionQuery.matches);
    }

    function scrollToScreen(index) {
      const bounded = Math.max(0, Math.min(totalScreens - 1, index));
      const target = screens[bounded];
      if (!target) return;

      target.scrollIntoView({
        behavior: isReducedMotionActive() ? 'auto' : 'smooth',
        block: 'start',
      });
    }

    function setActiveScreen(index) {
      activeIndex = index;
      const activeScreen = screens[index];
      if (!activeScreen) return;

      const activeId = activeScreen.id;

      dots.forEach(function (dot) {
        const isCurrent = dot.dataset.target === activeId;
        dot.classList.toggle('is-active', isCurrent);
        if (isCurrent) {
          dot.setAttribute('aria-current', 'step');
        } else {
          dot.removeAttribute('aria-current');
        }
      });
    }

    function revealAllImmediately() {
      screens.forEach(function (screen) {
        screen.classList.remove('is-leaving');
        screen.classList.add('is-visible');
        screen.setAttribute('data-reveal-state', 'visible');
      });
    }

    function revealSection(section) {
      section.classList.remove('is-leaving');
      section.classList.add('is-visible');
      section.setAttribute('data-reveal-state', 'visible');
    }

    function hideQuoteSection(section) {
      if (!section.id.startsWith('soz-')) return;
      if (section.classList.contains('is-visible')) {
        section.classList.remove('is-visible');
        section.classList.add('is-leaving');
        section.setAttribute('data-reveal-state', 'hidden');
      }
    }

    /**
     * Sayfa açılışında veya URL hash/kaydırma konumu yenilendiğinde
     * görünür bölümün anında belirginleşmesini sağlar.
     */
    function syncVisibleScreensByPosition() {
      const viewportHeight =
        window.innerHeight || document.documentElement.clientHeight || 1;
      let bestIndex = activeIndex;
      let bestVisibleRatio = 0;

      screens.forEach(function (screen, idx) {
        const rect = screen.getBoundingClientRect();
        const visiblePx =
          Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0);
        const ratio = Math.max(
          0,
          Math.min(1, visiblePx / Math.min(rect.height || viewportHeight, viewportHeight))
        );

        if (ratio > bestVisibleRatio) {
          bestVisibleRatio = ratio;
          bestIndex = idx;
        }

        if (isReducedMotionActive()) {
          revealSection(screen);
        } else if (ratio >= 0.28) {
          revealSection(screen);
        } else if (ratio < 0.16) {
          hideQuoteSection(screen);
        }
      });

      if (bestVisibleRatio >= 0.25) {
        setActiveScreen(bestIndex);
      }
    }

    // Tıklanabilir bölüm düğmeleri (ilerleme noktaları, Hikâyeye başla, Başa dön)
    document.querySelectorAll('[data-target]').forEach(function (button) {
      button.addEventListener('click', function () {
        const targetId = button.getAttribute('data-target');
        const idx = screens.findIndex((s) => s.id === targetId);
        if (idx !== -1) {
          scrollToScreen(idx);
        }
      });
    });

    // Temel kaydırma görünürlük animasyon kontrolcüsü (IntersectionObserver + fallback)
    function initScrollRevealAnimations() {
      if (isReducedMotionActive()) {
        revealAllImmediately();
      }

      if ('IntersectionObserver' in window) {
        const ratios = new Map();

        const observer = new IntersectionObserver(
          function (entries) {
            const reduced = isReducedMotionActive();

            entries.forEach(function (entry) {
              const target = entry.target;
              ratios.set(target, entry.intersectionRatio);

              if (reduced) {
                revealSection(target);
                return;
              }

              if (entry.isIntersecting && entry.intersectionRatio >= 0.28) {
                revealSection(target);
              } else if (!entry.isIntersecting || entry.intersectionRatio < 0.16) {
                hideQuoteSection(target);
              }
            });

            // En yüksek görünürlük oranına sahip bölümü aktif olarak işaretle
            let bestIndex = activeIndex;
            let bestRatio = 0;
            screens.forEach(function (screen, idx) {
              const ratio = ratios.get(screen) || 0;
              if (ratio > bestRatio) {
                bestRatio = ratio;
                bestIndex = idx;
              }
            });

            if (bestRatio >= 0.25) {
              setActiveScreen(bestIndex);
            }
          },
          {
            root: null,
            rootMargin: '0px',
            threshold: [0, 0.16, 0.28, 0.5, 0.75],
          }
        );

        screens.forEach(function (screen) {
          observer.observe(screen);
        });
      } else {
        // IntersectionObserver desteklemeyen tarayıcılar için rAF tabanlı kaydırma yedeği
        let scrollTicking = false;
        window.addEventListener(
          'scroll',
          function () {
            if (scrollTicking) return;
            scrollTicking = true;
            window.requestAnimationFrame(function () {
              syncVisibleScreensByPosition();
              scrollTicking = false;
            });
          },
          { passive: true }
        );
      }

      // Kullanıcı sistem ayarlarından 'prefers-reduced-motion' tercihini değiştirirse anında uygula
      if (reducedMotionQuery) {
        const onMotionPreferenceChange = function () {
          if (isReducedMotionActive()) {
            revealAllImmediately();
          } else {
            syncVisibleScreensByPosition();
          }
        };

        if (typeof reducedMotionQuery.addEventListener === 'function') {
          reducedMotionQuery.addEventListener('change', onMotionPreferenceChange);
        } else if (typeof reducedMotionQuery.addListener === 'function') {
          reducedMotionQuery.addListener(onMotionPreferenceChange);
        }
      }

      syncVisibleScreensByPosition();
    }

    // Klavye ile bölümler arasında yumuşak gezinti
    document.addEventListener('keydown', function (event) {
      if (event.altKey || event.ctrlKey || event.metaKey) {
        return;
      }

      const tag = document.activeElement
        ? document.activeElement.tagName.toLowerCase()
        : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        return;
      }

      if (event.key === 'ArrowDown' || event.key === 'PageDown') {
        if (activeIndex < totalScreens - 1) {
          event.preventDefault();
          scrollToScreen(activeIndex + 1);
        }
      } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
        if (activeIndex > 0) {
          event.preventDefault();
          scrollToScreen(activeIndex - 1);
        }
      } else if (event.key === 'Home') {
        event.preventDefault();
        scrollToScreen(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        scrollToScreen(totalScreens - 1);
      }
    });

    setActiveScreen(0);
    initScrollRevealAnimations();
  }

  /* ========================================================================
     Başlatma
     ======================================================================== */

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initTimePanel();
    initStoryNavigation();
  });
})();
