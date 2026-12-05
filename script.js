<script>
    (function () {
      'use strict';

      /* ---------- YEAR ---------- */
      const yearEl = document.getElementById('year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();

      /* ---------- DOM ---------- */
      const sections = document.querySelectorAll('.page-section');
      const navLinks = document.querySelectorAll('.nav-link');
      const hamburger = document.querySelector('.hamburger');
      const navList = document.querySelector('.nav-list');
      const aiWorld = document.querySelector('.ai-world');

      const pageTitles = {
        home: 'Sapna Pareek | Digital Marketing Portfolio',
        about: 'About Me | Sapna Pareek',
        toolkit: 'My Digital Toolkit | Sapna Pareek',
        projects: 'Client Work & Projects | Sapna Pareek'
      };

      /* ============================================================
         CORE: showPage — hides ALL sections, shows ONLY the target.
         This is what makes "click Home → only Home opens" work.
         ============================================================ */
      function showPage(pageId, updateHash) {
        // 1) Hide EVERY section first
        sections.forEach((s) => {
          s.classList.remove('active');
          s.style.display = 'none'; // belt + braces, in case CSS is overridden
        });

        // 2) Show ONLY the requested section
        const target = document.getElementById('page-' + pageId);
        if (!target) {
          // fallback: show home if the id was invalid
          const home = document.getElementById('page-home');
          if (home) {
            home.classList.add('active');
            home.style.display = 'block';
          }
          return;
        }
        target.classList.add('active');
        target.style.display = 'block';

        // 3) Scroll to top smoothly
        window.scrollTo({ top: 0, behavior: 'smooth' });

        // 4) Re-trigger reveal animations inside the target
        target.querySelectorAll('.reveal').forEach((el) => {
          el.classList.remove('in-view');
          requestAnimationFrame(() => {
            requestAnimationFrame(() => el.classList.add('in-view'));
          });
        });

        // 5) Update active nav link
        navLinks.forEach((link) => {
          link.classList.toggle('active', link.dataset.page === pageId);
        });

        // 6) Close mobile menu
        if (navList && hamburger) {
          navList.classList.remove('open');
          hamburger.classList.remove('active');
          hamburger.setAttribute('aria-expanded', 'false');
        }

        // 7) Update title
        document.title = pageTitles[pageId] || pageTitles.home;

        // 8) Update URL hash (pushState so back-button works too)
        if (updateHash !== false && window.location.hash !== '#' + pageId) {
          history.pushState({ page: pageId }, '', '#' + pageId);
        }
      }

      /* ============================================================
         BIND EVERY CLICKABLE PAGE TRIGGER
         This includes:
         - Logo (data-page="home")
         - Header nav links (Home / About / Toolkit / Projects)
         - Footer links (Home / About / Toolkit / Projects)
         - CTA buttons inside sections ("Explore My Portfolio", "Get In Touch", etc.)
         ============================================================ */
      function bindPageTriggers() {
        document.querySelectorAll('[data-page]').forEach((el) => {
          // Avoid double-binding
          if (el.dataset.bound === '1') return;
          el.dataset.bound = '1';

          el.addEventListener('click', (e) => {
            const page = el.dataset.page;
            if (!page) return;
            e.preventDefault();
            e.stopPropagation();
            showPage(page);
          });
        });
      }
      bindPageTriggers();

      /* ============================================================
         HASH ROUTING — supports #home, #about, #toolkit, #projects
         ============================================================ */
      function handleHash() {
        const hash = (window.location.hash || '').replace('#', '') || 'home';
        const valid = ['home', 'about', 'toolkit', 'projects'];
        showPage(valid.includes(hash) ? hash : 'home', false);
      }

      // On initial load + when hash changes (back/forward buttons)
      window.addEventListener('hashchange', handleHash);
      window.addEventListener('popstate', handleHash);
      handleHash();

      /* ============================================================
         AI WORLD CLICK → TOOLKIT
         ============================================================ */
      if (aiWorld) {
        aiWorld.addEventListener('click', () => showPage('toolkit'));
      }

      /* ============================================================
         MOBILE NAV
         ============================================================ */
      if (hamburger && navList) {
        hamburger.addEventListener('click', () => {
          const isOpen = navList.classList.toggle('open');
          hamburger.classList.toggle('active', isOpen);
          hamburger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });

        document.addEventListener('click', (e) => {
          if (!navList.contains(e.target) && !hamburger.contains(e.target)) {
            navList.classList.remove('open');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
          }
        });
      }

      /* ============================================================
         SCROLL REVEAL
         ============================================================ */
      const revealEls = document.querySelectorAll('.reveal');
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduceMotion) {
        revealEls.forEach((el) => el.classList.add('in-view'));
      } else if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('in-view');
                io.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
        );
        revealEls.forEach((el) => io.observe(el));
      } else {
        revealEls.forEach((el) => el.classList.add('in-view'));
      }

      /* ============================================================
         NETWORK PARTICLE BACKGROUND
         ============================================================ */
      const canvas = document.getElementById('networkCanvas');
      if (!canvas || reduceMotion) return;

      const ctx = canvas.getContext('2d');
      let width = 0, height = 0;
      let particles = [];
      let rafId = null;
      let isVisible = true;

      const DENSITY = 0.00009;
      const MAX_PARTICLES = 70;
      const LINK_DISTANCE = 140;

      function resize() {
        width = canvas.width = window.innerWidth * window.devicePixelRatio;
        height = canvas.height = window.innerHeight * window.devicePixelRatio;
        canvas.style.width = window.innerWidth + 'px';
        canvas.style.height = window.innerHeight + 'px';
        createParticles();
      }

      function createParticles() {
        const target = Math.min(MAX_PARTICLES, Math.floor(width * height * DENSITY));
        particles = [];
        for (let i = 0; i < target; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.25,
            vy: (Math.random() - 0.5) * 0.25,
            r: (Math.random() * 1.4 + 0.6) * window.devicePixelRatio
          });
        }
      }

      function draw() {
        if (!isVisible) return;
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            const dx = p.x - q.x;
            const dy = p.y - q.y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < LINK_DISTANCE * window.devicePixelRatio) {
              const alpha = (1 - dist / (LINK_DISTANCE * window.devicePixelRatio)) * 0.18;
              ctx.strokeStyle = 'rgba(30, 144, 255, ' + alpha + ')';
              ctx.lineWidth = 1;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }

        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < 0 || p.x > width) p.vx *= -1;
          if (p.y < 0 || p.y > height) p.vy *= -1;
          ctx.beginPath();
          ctx.fillStyle = 'rgba(0, 102, 204, 0.55)';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(draw);
      }

      function start() {
        if (rafId) return;
        isVisible = true;
        draw();
      }

      function stop() {
        isVisible = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      }

      document.addEventListener('visibilitychange', () => {
        if (document.hidden) stop();
        else start();
      });

      let resizeTimer;
      window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(resize, 200);
      });

      resize();
      start();
    })();
  </script>
