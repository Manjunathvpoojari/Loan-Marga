/* ============================================
   LoanMarga — Landing Page JavaScript
   ============================================ */

(function () {
  'use strict';

  // ---------- DOM References ----------
  const header = document.getElementById('site-header');
  const hamburger = document.getElementById('hamburger-btn');
  const drawer = document.getElementById('mobile-drawer');
  const overlay = document.getElementById('drawer-overlay');
  const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
  const heroShapes = document.querySelectorAll('.hero-shape');
  const sections = document.querySelectorAll('section[id]');

  // ---------- Header scroll effect ----------
  let lastScroll = 0;

  function updateHeader() {
    const scrollY = window.scrollY;
    if (scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
    lastScroll = scrollY;
  }

  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();

  // ---------- Smooth scrolling for anchor links ----------
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = target.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({
          top: elementPosition - headerOffset,
          behavior: 'smooth'
        });
        // Close mobile drawer if open
        closeDrawer();
      }
    });
  });

  // ---------- Mobile hamburger menu ----------
  function openDrawer() {
    hamburger.classList.add('open');
    drawer.classList.add('open');
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    hamburger.classList.remove('open');
    drawer.classList.remove('open');
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', function () {
    if (drawer.classList.contains('open')) {
      closeDrawer();
    } else {
      openDrawer();
    }
  });

  overlay.addEventListener('click', closeDrawer);

  // ---------- Active nav link highlighting ----------
  function updateActiveNav() {
    const scrollY = window.scrollY + 120;

    sections.forEach(function (section) {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollY >= top && scrollY < top + height) {
        navLinks.forEach(function (link) {
          link.classList.remove('active');
          const href = link.getAttribute('href');
          if (href === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ---------- Scroll-reveal (IntersectionObserver) ----------
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -50px 0px'
    }
  );

  revealElements.forEach(function (el) {
    revealObserver.observe(el);
  });

  // ---------- Animated number counters ----------
  const statElements = document.querySelectorAll('[data-count]');
  let statsAnimated = false;

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute('data-count'));
    const suffix = el.getAttribute('data-suffix') || '';
    const prefix = el.getAttribute('data-prefix') || '';
    const isDecimal = String(target).indexOf('.') !== -1;
    const duration = 2000;
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = target * eased;

      if (isDecimal) {
        el.textContent = prefix + current.toFixed(1) + suffix;
      } else {
        el.textContent = prefix + Math.floor(current).toLocaleString('en-IN') + suffix;
      }

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        if (isDecimal) {
          el.textContent = prefix + target.toFixed(1) + suffix;
        } else {
          el.textContent = prefix + Math.floor(target).toLocaleString('en-IN') + suffix;
        }
      }
    }

    requestAnimationFrame(update);
  }

  const statsObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting && !statsAnimated) {
          statsAnimated = true;
          statElements.forEach(function (el) {
            animateCounter(el);
          });
          statsObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.3 }
  );

  const statsContainer = document.getElementById('hero-stats');
  if (statsContainer) {
    statsObserver.observe(statsContainer);
  }

  // ---------- Parallax effect on hero shapes ----------
  function updateParallax() {
    const scrollY = window.scrollY;
    if (scrollY > window.innerHeight) return; // Skip if past hero

    heroShapes.forEach(function (shape, index) {
      const speed = 0.02 + (index * 0.01);
      const yOffset = scrollY * speed;
      const xOffset = scrollY * speed * 0.3 * (index % 2 === 0 ? 1 : -1);
      shape.style.transform = 'translate(' + xOffset + 'px, ' + yOffset + 'px)';
    });
  }

  window.addEventListener('scroll', updateParallax, { passive: true });

  // ---------- Timeline connector animation ----------
  const timelineFill = document.getElementById('timeline-fill');

  if (timelineFill) {
    const timelineObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            timelineFill.classList.add('animate');
            timelineObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    timelineObserver.observe(timelineFill.parentElement);
  }

  // ---------- Dashboard mockup bar animation ----------
  const mockupBars = document.querySelectorAll('.mockup-bar');
  const mockupChart = document.querySelector('.mockup-chart');

  if (mockupChart) {
    const mockupObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            mockupBars.forEach(function (bar) {
              const h = bar.getAttribute('data-height');
              bar.style.height = h + '%';
            });
            mockupObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    mockupObserver.observe(mockupChart);
  }

  // ---------- Metric bar animation ----------
  const metricBars = document.querySelectorAll('.metric-bar-fill');

  const metricObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const bar = entry.target;
          const width = bar.getAttribute('data-width');
          bar.style.width = width + '%';
          bar.classList.add('animate');
          metricObserver.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );

  metricBars.forEach(function (bar) {
    metricObserver.observe(bar);
  });

})();
