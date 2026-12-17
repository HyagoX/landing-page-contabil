(() => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileDrawer = document.getElementById('menu-mobile');
  const navLinks = Array.from(document.querySelectorAll('.nav-link, .mobile-nav-link'));

  // 1. Header elevation on scroll
  const syncHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };
  syncHeaderState();
  window.addEventListener('scroll', syncHeaderState, { passive: true });

  // 2. Mobile menu drawer
  const setDrawerOpen = (open) => {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute(
      'aria-label',
      open ? 'Fechar menu de navegação' : 'Abrir menu de navegação'
    );
    mobileDrawer.hidden = !open;
  };

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 960 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setDrawerOpen(false);
      }
    });
  }

  // 3. Smooth anchor navigation & active state tracking
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      const target = document.querySelector(href);
      if (!target) return;

      event.preventDefault();
      if (mobileDrawer && !mobileDrawer.hidden) {
        setDrawerOpen(false);
      }

      target.scrollIntoView({
        behavior: prefersReducedMotion.matches ? 'auto' : 'smooth',
        block: 'start',
      });

      if (window.history && window.history.pushState) {
        window.history.pushState(null, '', href);
      }
    });
  });

  const sections = Array.from(document.querySelectorAll('main > section'));
  const setActiveNav = (id) => {
    navLinks.forEach((link) => {
      const matches = Boolean(id) && link.getAttribute('href') === `#${id}`;
      link.classList.toggle('is-active', matches);
      if (matches) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  if (sections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNav(entry.target.id || null);
          }
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach((section) => navObserver.observe(section));
  }

  // 4. Scroll reveal (one-time per element, respects prefers-reduced-motion)
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if (!prefersReducedMotion.matches && 'IntersectionObserver' in window && revealElements.length > 0) {
    document.documentElement.classList.add('js-reveal-ready');

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -32px 0px',
      }
    );

    revealElements.forEach((element) => revealObserver.observe(element));
  } else {
    revealElements.forEach((element) => element.classList.add('is-visible'));
  }

  // 5. Accessible FAQ accordion with smooth height/opacity transition
  const accordion = document.querySelector('[data-accordion]');

  if (accordion) {
    const triggers = Array.from(accordion.querySelectorAll('.faq-trigger'));

    const closePanel = (trigger, panel) => {
      trigger.setAttribute('aria-expanded', 'false');
      panel.classList.remove('is-open');

      if (prefersReducedMotion.matches) {
        panel.hidden = true;
        return;
      }

      const finishClose = () => {
        if (trigger.getAttribute('aria-expanded') === 'false') {
          panel.hidden = true;
        }
      };

      const onTransitionEnd = (event) => {
        if (event.target === panel && event.propertyName === 'grid-template-rows') {
          panel.removeEventListener('transitionend', onTransitionEnd);
          finishClose();
        }
      };

      panel.addEventListener('transitionend', onTransitionEnd);
      window.setTimeout(() => {
        panel.removeEventListener('transitionend', onTransitionEnd);
        finishClose();
      }, 360);
    };

    const openPanel = (trigger, panel) => {
      trigger.setAttribute('aria-expanded', 'true');
      panel.hidden = false;

      if (prefersReducedMotion.matches) {
        panel.classList.add('is-open');
        return;
      }

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (trigger.getAttribute('aria-expanded') === 'true') {
            panel.classList.add('is-open');
          }
        });
      });
    };

    triggers.forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const panelId = trigger.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (!panel) return;

        const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

        if (!isExpanded) {
          triggers.forEach((otherTrigger) => {
            if (otherTrigger !== trigger && otherTrigger.getAttribute('aria-expanded') === 'true') {
              const otherPanelId = otherTrigger.getAttribute('aria-controls');
              const otherPanel = otherPanelId ? document.getElementById(otherPanelId) : null;
              if (otherPanel) closePanel(otherTrigger, otherPanel);
            }
          });
          openPanel(trigger, panel);
        } else {
          closePanel(trigger, panel);
        }
      });
    });
  }

  // 6. Dynamic footer year
  const yearEl = document.getElementById('ano-atual');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
