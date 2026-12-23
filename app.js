(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.getElementById('site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  // ---------------------------------------------------------------------------
  // 1. Header scrolled border & mobile menu
  // ---------------------------------------------------------------------------
  const updateHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  if (menuToggle && mobileNav) {
    const closeMenu = () => {
      menuToggle.setAttribute('aria-expanded', 'false');
      mobileNav.hidden = true;
    };

    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
      mobileNav.hidden = isOpen;
    });

    mobileNav.querySelectorAll('a, button').forEach((item) => {
      item.addEventListener('click', closeMenu);
    });
  }

  // ---------------------------------------------------------------------------
  // 2. Scroll reveals (IntersectionObserver)
  // ---------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // ---------------------------------------------------------------------------
  // 3. Restrained scroll zoom + pinned Extreme Temperature choreography
  // ---------------------------------------------------------------------------
  const zoomLayers = Array.from(document.querySelectorAll('[data-zoom-layer]'));
  const pinSection = document.getElementById('extreme-temp');
  const thermalFill = document.querySelector('[data-thermal-fill]');
  const desktopQuery = window.matchMedia('(min-width: 960px)');

  if (!prefersReducedMotion) {
    let ticking = false;

    const onScrollFrame = () => {
      ticking = false;
      const vh = window.innerHeight || 1;

      // Subtle scroll zoom on editorial visuals
      zoomLayers.forEach((layer) => {
        const rect = layer.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > vh + 120) return;

        const isHero = layer.classList.contains('hero-media');
        if (isHero) {
          const progress = Math.min(Math.max(-rect.top / Math.max(rect.height, 1), 0), 1);
          const scale = 1 + progress * 0.08;
          layer.style.transform = `scale(${scale.toFixed(4)})`;
        } else {
          const img = layer.querySelector('img');
          if (!img) return;
          const progress = Math.min(Math.max((vh - rect.top) / (vh + rect.height), 0), 1);
          const scale = 1 + progress * 0.065;
          img.style.transform = `scale(${scale.toFixed(4)})`;
        }
      });

      // Pinned Extreme Temperature section progress (desktop only)
      if (pinSection) {
        if (desktopQuery.matches) {
          const rect = pinSection.getBoundingClientRect();
          const maxScroll = Math.max(pinSection.offsetHeight - vh, 1);
          const progress = Math.min(Math.max(-rect.top / maxScroll, 0), 1);

          const scale = 1 + progress * 0.1;
          const copyOpacity = Math.min(Math.max(0.55 + progress * 0.65, 0.55), 1);
          const copyY = (1 - Math.min(Math.max(progress / 0.55, 0), 1)) * 14;

          pinSection.style.setProperty('--pin-scale', scale.toFixed(4));
          pinSection.style.setProperty('--pin-copy-opacity', copyOpacity.toFixed(3));
          pinSection.style.setProperty('--pin-copy-y', `${copyY.toFixed(1)}px`);

          if (thermalFill) {
            const fill = 0.18 + progress * 0.82;
            thermalFill.style.transform = `scaleY(${fill.toFixed(3)})`;
          }
        } else {
          pinSection.style.removeProperty('--pin-scale');
          pinSection.style.removeProperty('--pin-copy-opacity');
          pinSection.style.removeProperty('--pin-copy-y');
          if (thermalFill) {
            thermalFill.style.transform = 'scaleY(1)';
          }
        }
      }
    };

    const requestTick = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(onScrollFrame);
      }
    };

    onScrollFrame();
    window.addEventListener('scroll', requestTick, { passive: true });
    window.addEventListener('resize', requestTick, { passive: true });
  }

  // ---------------------------------------------------------------------------
  // 4. Accessible horizontal Industry selector
  //    Copy strictly uses facts supplied in the brief (zero invented claims).
  // ---------------------------------------------------------------------------
  const INDUSTRIES = {
    glass: {
      title: 'Glass',
      line: 'Lubricants, coatings, moulds and spares for the glass line.',
      cta: 'Get a Glass recommendation',
      topic: 'Industry Recommendation: Glass',
      img: 'assets/glass-bottles.jpg',
      alt: 'Glowing molten amber glass bottles moving along a dark steel glass-plant conveyor line',
    },
    food: {
      title: 'Food & Pharma',
      line: 'NSF-registered lubricants, supplied in original sealed packs.',
      cta: 'Get a Food & Pharma recommendation',
      topic: 'Industry Recommendation: Food & Pharma',
      img: 'assets/food-grade-pack.jpg',
      alt: 'Sealed brushed stainless-steel industrial canister beside a mirror-polished steel bearing and amber oil drop',
    },
    automotive: {
      title: 'Automotive',
      line: 'Specialty lubricants and chain oils for presses and production lines.',
      cta: 'Get an Automotive recommendation',
      topic: 'Industry Recommendation: Automotive',
      img: 'assets/chain-oil.jpg',
      alt: 'Heavy steel industrial roller chain glistened with golden amber high-temperature chain oil',
    },
    textile: {
      title: 'Textile',
      line: 'Chain oils for stenters, ovens and continuous textile lines.',
      cta: 'Get a Textile recommendation',
      topic: 'Industry Recommendation: Textile',
      img: 'assets/chain-oil.jpg',
      alt: 'Heavy steel industrial roller chain glistened with golden amber high-temperature chain oil',
    },
    steel: {
      title: 'Steel',
      line: 'Molyslip Ceramslip anti-seize, built for extreme heat up to 1500°C.',
      cta: 'Get a Steel recommendation',
      topic: 'Industry Recommendation: Steel',
      img: 'assets/extreme-temp-bearing.jpg',
      alt: 'Precision steel bearing ring coated with silver ceramic anti-seize compound and warm amber inner glow',
    },
    film: {
      title: 'Plastic Film',
      line: 'Chain oils for ovens and high-temperature plastic film lines.',
      cta: 'Get a Plastic Film recommendation',
      topic: 'Industry Recommendation: Plastic Film',
      img: 'assets/hero-oil-drop.jpg',
      alt: 'Macro close-up of a golden amber industrial oil drop above a precision dark steel bearing',
    },
    ports: {
      title: 'Ports & Offshore',
      line: 'Industrial lubricants, coatings and consumables for demanding duty.',
      cta: 'Get a Ports & Offshore recommendation',
      topic: 'Industry Recommendation: Ports & Offshore',
      img: 'assets/extreme-temp-bearing.jpg',
      alt: 'Precision steel bearing ring coated with silver ceramic anti-seize compound and warm amber inner glow',
    },
  };

  const tabList = document.querySelector('.industry-tabs');
  const tabs = tabList ? Array.from(tabList.querySelectorAll('[role="tab"]')) : [];
  const panel = document.getElementById('industry-panel');
  const panelTitle = document.getElementById('industry-title');
  const panelLine = document.getElementById('industry-line');
  const panelCta = document.getElementById('industry-cta');
  const panelImg = document.getElementById('industry-img');

  const selectIndustry = (tab, moveFocus = false) => {
    const key = tab.dataset.industry;
    const data = INDUSTRIES[key];
    if (!data || !panel || !panelTitle || !panelLine || !panelCta || !panelImg) return;

    tabs.forEach((t) => {
      const selected = t === tab;
      t.setAttribute('aria-selected', String(selected));
      t.setAttribute('tabindex', selected ? '0' : '-1');
    });

    panel.setAttribute('aria-labelledby', tab.id);
    if (moveFocus) tab.focus();
    tab.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });

    const swapContent = () => {
      panelTitle.textContent = data.title;
      panelLine.textContent = data.line;
      panelCta.dataset.openInquiry = data.topic;
      panelCta.innerHTML = `${data.cta} <span class="link-arrow" aria-hidden="true">→</span>`;
      if (panelImg.getAttribute('src') !== data.img) {
        panelImg.setAttribute('src', data.img);
      }
      panelImg.setAttribute('alt', data.alt);
    };

    if (prefersReducedMotion) {
      swapContent();
    } else {
      panel.classList.add('is-switching');
      window.setTimeout(() => {
        swapContent();
        panel.classList.remove('is-switching');
      }, 160);
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => selectIndustry(tab, false));

    tab.addEventListener('keydown', (event) => {
      let targetIndex = null;
      if (event.key === 'ArrowRight') targetIndex = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') targetIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') targetIndex = 0;
      if (event.key === 'End') targetIndex = tabs.length - 1;

      if (targetIndex !== null) {
        event.preventDefault();
        selectIndustry(tabs[targetIndex], true);
      }
    });
  });

  // ---------------------------------------------------------------------------
  // 5. Accessible native <dialog> for inquiry CTA
  // ---------------------------------------------------------------------------
  const dialog = document.getElementById('inquiry-dialog');
  const dialogClose = document.getElementById('dialog-close');
  const dialogCancel = document.getElementById('dialog-cancel');
  const successClose = document.getElementById('success-close');
  const form = document.getElementById('inquiry-form');
  const successView = document.getElementById('inquiry-success');
  const successSummary = document.getElementById('success-summary');
  const topicInput = document.getElementById('inq-topic');
  const formError = document.getElementById('form-error');

  const openInquiry = (topic) => {
    if (!dialog || !form || !successView) return;
    form.hidden = false;
    successView.hidden = true;
    if (formError) formError.hidden = true;
    if (topicInput) topicInput.value = topic || 'General Inquiry';

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  };

  const closeDialog = () => {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
    }
  };

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-open-inquiry]');
    if (!trigger) return;
    openInquiry(trigger.getAttribute('data-open-inquiry'));
  });

  if (dialogClose) dialogClose.addEventListener('click', closeDialog);
  if (dialogCancel) dialogCancel.addEventListener('click', closeDialog);
  if (successClose) successClose.addEventListener('click', closeDialog);

  if (dialog) {
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeDialog();
    });
  }

  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = form.elements.name.value.trim();
      const company = form.elements.company.value.trim();
      const email = form.elements.email.value.trim();
      const topic = form.elements.topic.value.trim();

      const notes = form.elements.notes.value.trim();

      if (!name || !company || !email || !email.includes('@')) {
        if (formError) {
          formError.textContent = 'Please enter your name, company, and a valid work email.';
          formError.hidden = false;
        }
        return;
      }

      if (formError) formError.hidden = true;
      form.hidden = true;
      if (successSummary) {
        successSummary.textContent = `${name} (${company}) — ${topic}.`;
      }
      const mailtoLink = document.getElementById('mailto-link');
      if (mailtoLink) {
        const subject = encodeURIComponent(`JDK Inquiry: ${topic}`);
        const body = encodeURIComponent(
          `Name: ${name}\nCompany: ${company}\nEmail: ${email}\nFocus: ${topic}\n\n${notes}`
        );
        mailtoLink.href = `mailto:sales@jdkenggsolutions.com?subject=${subject}&body=${body}`;
      }
      if (successView) successView.hidden = false;
    });
  }
})();
