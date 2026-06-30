/* =========================================================
   CABINET LORNE — Scripts principaux
   ========================================================= */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------- Header scroll state ---------
  const header = document.querySelector('.site-header');
  if (header) {
    let lastScroll = 0;
    const onScroll = () => {
      const y = window.scrollY;
      if (y > 50) header.classList.add('is-scrolled');
      else header.classList.remove('is-scrolled');
      lastScroll = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // --------- Mobile menu toggle ---------
  const navToggle = document.querySelector('.nav-toggle');
  const mainNav = document.querySelector('.main-nav');
  if (navToggle && mainNav) {
    navToggle.addEventListener('click', () => {
      const isOpen = mainNav.classList.toggle('is-open');
      navToggle.classList.toggle('is-open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });
    mainNav.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        mainNav.classList.remove('is-open');
        navToggle.classList.remove('is-open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });
  }

  // --------- Intersection Observer: reveal ---------
  const revealElements = document.querySelectorAll('[data-animate], [data-stagger]');
  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -80px 0px' });
    revealElements.forEach(el => io.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('is-visible'));
  }

  // --------- Animated counters ---------
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !prefersReducedMotion) {
    const format = (n) => {
      return Math.round(n).toLocaleString('fr-FR').replace(/,/g, ' ');
    };
    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute('data-count'));
      const duration = 2200;
      const start = performance.now();
      const easeOutExpo = (t) => t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

      const tick = (now) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = easeOutExpo(progress);
        el.textContent = format(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
        else el.textContent = format(target);
      };
      requestAnimationFrame(tick);
    };

    const counterIO = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(el => counterIO.observe(el));
  } else {
    counters.forEach(el => {
      const target = parseFloat(el.getAttribute('data-count'));
      el.textContent = Math.round(target).toLocaleString('fr-FR').replace(/,/g, ' ');
    });
  }

  // --------- Smooth scroll for anchors ---------
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const href = anchor.getAttribute('href');
      if (href === '#' || href.length < 2) return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      const headerOffset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  });

  // --------- Parallax sur hero (desktop uniquement) ---------
  if (!prefersReducedMotion && window.matchMedia('(min-width: 1024px)').matches) {
    const heroMedia = document.querySelector('.hero-media img, .page-hero-media img');
    if (heroMedia) {
      let ticking = false;
      const onScroll = () => {
        if (!ticking) {
          requestAnimationFrame(() => {
            const y = window.scrollY;
            const translateY = y * 0.3;
            heroMedia.style.transform = `translate3d(0, ${translateY}px, 0) scale(${1.02 + y * 0.0001})`;
            ticking = false;
          });
          ticking = true;
        }
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
  }

  // --------- Année dynamique footer ---------
  const yearEl = document.querySelector('[data-current-year]');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // --------- Active nav link ---------
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-link').forEach(link => {
    const href = link.getAttribute('href');
    if (!href) return;
    const linkFile = href.split('/').pop();
    if (linkFile === currentPath || (currentPath === '' && linkFile === 'index.html')) {
      link.classList.add('is-active');
    }
  });

  // --------- Formulaire de contact ---------
  const form = document.querySelector('.contact-form');
  if (form) {
    const status = form.querySelector('.form-status') || (() => {
      const el = document.createElement('div');
      el.className = 'form-status';
      form.appendChild(el);
      return el;
    })();

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const originalText = btn ? btn.textContent : '';
      if (btn) { btn.disabled = true; btn.textContent = 'Envoi en cours…'; }
      status.className = 'form-status';
      status.textContent = '';

      // TODO: remplacer l'URL par Formspree / Getform
      const endpoint = form.getAttribute('action');

      if (!endpoint || endpoint === '#') {
        // Mode simulation (démo)
        setTimeout(() => {
          status.className = 'form-status is-success';
          status.textContent = 'Merci — votre message a bien été pris en compte (mode démo). Activez Formspree pour recevoir les messages.';
          form.reset();
          if (btn) { btn.disabled = false; btn.textContent = originalText; }
        }, 900);
        return;
      }

      const formData = new FormData(form);
      fetch(endpoint, {
        method: 'POST',
        body: formData,
        headers: { 'Accept': 'application/json' }
      })
      .then(res => {
        if (res.ok) {
          status.className = 'form-status is-success';
          status.textContent = 'Merci — votre message nous est bien parvenu. Nous vous répondrons sous 48 heures.';
          form.reset();
        } else {
          throw new Error('Server error');
        }
      })
      .catch(() => {
        status.className = 'form-status is-error';
        status.textContent = 'Une erreur est survenue. Merci de réessayer ou de nous contacter directement par téléphone.';
      })
      .finally(() => {
        if (btn) { btn.disabled = false; btn.textContent = originalText; }
      });
    });
  }

  // --------- Subtle image hover tilt on desktop only ---------
  if (!prefersReducedMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.intro-visual-main, .split-visual').forEach(el => {
      el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const img = el.querySelector('img');
        if (img) {
          img.style.transform = `scale(1.04) translate3d(${x * -8}px, ${y * -8}px, 0)`;
        }
      });
      el.addEventListener('mouseleave', () => {
        const img = el.querySelector('img');
        if (img) img.style.transform = '';
      });
    });
  }
})();
