/* ============================================================
   PROMO SHAR — script.js
   ============================================================ */

(function () {
  'use strict';

  /* ── 1. SCROLL REVEAL ────────────────────────────────────── */
  function initReveal() {
    // Attach data-reveal to target elements
    const targets = [
      '.stats__item',
      '.partners__item',
      '.why__card',
      '.why__cta',
      '.cta__content',
      '.cta__visual',
      '.map-section__info',
    ];

    targets.forEach((sel, si) => {
      document.querySelectorAll(sel).forEach((el, i) => {
        el.setAttribute('data-reveal', '');
        el.setAttribute('data-delay', String(i + 1));
      });
    });

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
    );

    document.querySelectorAll('[data-reveal]').forEach((el) => io.observe(el));
  }

  /* ── 2. HEADER SCROLL SHADOW ─────────────────────────────── */
  function initHeaderScroll() {
    const header = document.querySelector('.header');
    if (!header) return;

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            header.classList.toggle('scrolled', window.scrollY > 8);
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  /* ── 3. STATS COUNTER ANIMATION ─────────────────────────── */
  function animateValue(el, from, to, duration, suffix, isDecimal) {
    const start = performance.now();
    const range = to - from;

    function step(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = from + range * ease;

      if (isDecimal) {
        el.textContent = current.toFixed(1) + suffix;
      } else {
        el.textContent = Math.round(current) + suffix;
      }

      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  function initCounters() {
    const items = [
      { selector: '[data-count="24"]',  to: 24,  suffix: '',  decimal: false },
      { selector: '[data-count="500"]', to: 500, suffix: '+', decimal: false },
      { selector: '[data-count="7"]',   to: 7,   suffix: '',  decimal: false },
      { selector: '[data-count="30"]',  to: 30,  suffix: '+', decimal: false },
    ];

    const statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    let fired = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !fired) {
          fired = true;
          items.forEach(({ selector, to, suffix, decimal }) => {
            const el = document.querySelector(selector);
            if (el) animateValue(el, 0, to, 1200, suffix, decimal);
          });

          // 4.9 special
          const ratingEl = document.querySelector('.stats__value:not([data-count])');
          if (ratingEl) {
            animateValue(ratingEl, 0, 4.9, 1200, '', true);
          }
          io.disconnect();
        }
      },
      { threshold: 0.4 }
    );
    io.observe(statsSection);
  }

  /* ── 4. PHONE MASK ───────────────────────────────────────── */
  function initPhoneMask() {
    const phoneInput = document.querySelector('input[type="tel"]');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', function () {
      let digits = this.value.replace(/\D/g, '');
      if (digits.length === 0) { this.value = ''; return; }
      if (digits[0] === '8') digits = '7' + digits.slice(1);
      if (digits[0] !== '7') digits = '7' + digits;

      const d = digits.slice(0, 11);
      let formatted = '+7';
      if (d.length > 1)  formatted += ' (' + d.slice(1, 4);
      if (d.length >= 4)  formatted += ')';
      if (d.length >= 4)  formatted += ' ' + d.slice(4, 7);
      if (d.length >= 7)  formatted += '-' + d.slice(7, 9);
      if (d.length >= 9)  formatted += '-' + d.slice(9, 11);

      this.value = formatted;
    });
  }

  /* ── 5. FORM HANDLING ────────────────────────────────────── */
  function initForm() {
    const form = document.getElementById('ctaForm');
    if (!form) return;

    const submitBtn = form.querySelector('.cta__submit');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const nameInput  = form.querySelector('input[name="name"]');
      const phoneInput = form.querySelector('input[name="phone"]');
      let valid = true;

      // Validate name
      if (!nameInput.value.trim()) {
        nameInput.classList.add('error');
        nameInput.focus();
        valid = false;
      } else {
        nameInput.classList.remove('error');
      }

      // Validate phone
      if (!phoneInput.value.trim() || phoneInput.value.replace(/\D/g, '').length < 11) {
        phoneInput.classList.add('error');
        if (valid) phoneInput.focus();
        valid = false;
      } else {
        phoneInput.classList.remove('error');
      }

      if (!valid) return;

      // Success state
      submitBtn.textContent = '✓ Заявка принята!';
      submitBtn.classList.add('success');
      form.querySelectorAll('.cta__input').forEach((inp) => {
        inp.value = '';
        inp.classList.remove('error');
        inp.style.borderColor = '#8EDA3F';
      });

      setTimeout(() => {
        submitBtn.textContent = 'Заказать звонок';
        submitBtn.classList.remove('success');
        form.querySelectorAll('.cta__input').forEach((inp) => {
          inp.style.borderColor = '';
        });
      }, 4000);
    });

    // Clear error on input
    form.querySelectorAll('.cta__input').forEach((inp) => {
      inp.addEventListener('input', () => inp.classList.remove('error'));
    });
  }

  /* ── 6. HERO BALLOON PARALLAX ON MOUSE MOVE ──────────────── */
  function initHeroParallax() {
    const hero  = document.querySelector('.hero');
    const scene = document.querySelector('.balloons-scene');
    if (!hero || !scene) return;

    let rafId = null;
    let targetX = 0, targetY = 0, currentX = 0, currentY = 0;

    hero.addEventListener(
      'mousemove',
      (e) => {
        const rect = hero.getBoundingClientRect();
        const cx   = rect.width  / 2;
        const cy   = rect.height / 2;
        targetX = ((e.clientX - rect.left) - cx) / cx;
        targetY = ((e.clientY - rect.top)  - cy) / cy;
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    hero.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
    });

    function tick() {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      scene.style.transform = `translate(${currentX * 10}px, ${currentY * 7}px)`;
      rafId = Math.abs(currentX - targetX) > 0.001 || Math.abs(currentY - targetY) > 0.001
        ? requestAnimationFrame(tick)
        : null;
    }
  }

  /* ── 7. BALLOON HOVER POP ────────────────────────────────── */
  function initBalloonHover() {
    document.querySelectorAll('.b').forEach((b) => {
      b.style.cursor = 'pointer';
      b.addEventListener('mouseenter', () => {
        b.style.filter = 'brightness(1.12) saturate(1.15)';
        b.style.zIndex = '20';
      });
      b.addEventListener('mouseleave', () => {
        b.style.filter = '';
        b.style.zIndex = '';
      });
    });
  }

  /* ── 8. SMOOTH ANCHOR SCROLL ─────────────────────────────── */
  function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const id  = anchor.getAttribute('href');
        if (id === '#') return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const headerH = document.querySelector('.header')?.offsetHeight ?? 64;
        const top = target.getBoundingClientRect().top + window.scrollY - headerH - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── 9. CATEGORIES ACTIVE STATE ──────────────────────────── */
  function initCategories() {
    document.querySelectorAll('.categories__item').forEach((item) => {
      item.addEventListener('click', function () {
        document.querySelectorAll('.categories__item').forEach((i) =>
          i.classList.remove('categories__item--active')
        );
        this.classList.add('categories__item--active');
      });
    });
  }

  /* ── INIT ─────────────────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', () => {
    initHeaderScroll();
    initReveal();
    initCounters();
    initPhoneMask();
    initForm();
    initHeroParallax();
    initBalloonHover();
    initSmoothScroll();
    initCategories();
  });

})();
