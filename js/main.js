(() => {
  'use strict';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Year ---------- */
  const year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- Nav: scrolled state, progress, mobile menu ---------- */
  const nav = $('.nav');
  const bar = $('.progress span');
  const toggle = $('#navToggle');
  const flow = $('.flow');

  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 40);
    const max = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (flow) {
      const r = flow.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3)));
      flow.style.setProperty('--flow', p.toFixed(3));
    }
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const closeMenu = () => {
    nav.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  };
  toggle.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    nav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  });
  $$('.nav__links a').forEach(a => a.addEventListener('click', closeMenu));
  addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) closeMenu(); });

  /* Active section highlight */
  const links = $$('.nav__links a[href^="#"]');
  const sections = links.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const secObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        links.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => secObs.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const siblings = el.parentElement ? $$(':scope > .reveal', el.parentElement) : [];
      const i = Math.max(0, siblings.indexOf(el));
      el.style.transitionDelay = reduced ? '0s' : `${Math.min(i, 6) * 0.08}s`;
      el.classList.add('is-in');
      obs.unobserve(el);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revObs.observe(el));

  /* ---------- Counters ---------- */
  const fmt = (n, el) => {
    const v = el.dataset.format === 'comma' ? Math.round(n).toLocaleString('en-US') : Math.round(n);
    return (el.dataset.prefix || '') + v + (el.dataset.suffix || '');
  };
  const countObs = new IntersectionObserver((entries, obs) => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target;
      const end = parseFloat(el.dataset.count);
      obs.unobserve(el);
      if (reduced) { el.textContent = fmt(end, el); return; }
      const dur = 1600, t0 = performance.now();
      const tick = t => {
        const p = Math.min(1, (t - t0) / dur);
        el.textContent = fmt(end * (1 - Math.pow(1 - p, 4)), el);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  /* ---------- Carousel ---------- */
  const track = $('#carousel');
  if (track) {
    const slides = $$('.slide', track);
    const prev = $('#prevSlide'), next = $('#nextSlide');
    const now = $('#slideNow'), total = $('#slideTotal');
    total.textContent = String(slides.length).padStart(2, '0');
    let current = 0;

    const setCurrent = i => {
      current = i;
      slides.forEach((s, k) => s.classList.toggle('is-current', k === i));
      now.textContent = String(i + 1).padStart(2, '0');
      prev.disabled = i === 0;
      next.disabled = i === slides.length - 1;
    };
    const goTo = i => {
      i = Math.max(0, Math.min(slides.length - 1, i));
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      track.scrollTo({ left: slides[i].offsetLeft - pad, behavior: reduced ? 'auto' : 'smooth' });
      setCurrent(i);
    };
    const detect = () => {
      const pad = parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
      let best = 0, dist = Infinity;
      slides.forEach((s, k) => {
        const d = Math.abs(s.offsetLeft - pad - track.scrollLeft);
        if (d < dist) { dist = d; best = k; }
      });
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) best = slides.length - 1;
      if (best !== current) setCurrent(best);
    };
    let raf;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(detect); }, { passive: true });
    prev.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current + 1));
    track.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); goTo(current + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(current - 1); }
    });

    /* Mouse drag (touch uses native scrolling) */
    let down = false, startX = 0, startL = 0, moved = false;
    track.addEventListener('pointerdown', e => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      down = true; moved = false; startX = e.clientX; startL = track.scrollLeft;
    });
    addEventListener('pointermove', e => {
      if (!down) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add('is-dragging'); }
      if (moved) track.scrollLeft = startL - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (moved) {
        track.classList.remove('is-dragging');
        detect();
        goTo(current);
      }
    });
    track.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);

    setCurrent(0);
  }

  /* ---------- Lightbox ---------- */
  const galleries = {
    calls: [
      ['assets/playbooks/calls-1.jpg', 'Inbound Call Handling Guide · Cover'],
      ['assets/playbooks/calls-2.jpg', 'Inbound Call Handling Guide · The standard six-stage call flow'],
      ['assets/playbooks/calls-3.jpg', 'Inbound Call Handling Guide · Call guide CG-3: billing query or unexpected charge']
    ],
    chat: [
      ['assets/playbooks/chat-1.jpg', 'Live Chat Support Playbook · Cover'],
      ['assets/playbooks/chat-2.jpg', 'Live Chat Support Playbook · Prioritising concurrent chats'],
      ['assets/playbooks/chat-3.jpg', 'Live Chat Support Playbook · Procedure CH-BIL: unexpected renewal charge']
    ],
    complaint: [
      ['assets/playbooks/complaint-1.jpg', 'Complaint Resolution & Escalation Playbook · Cover'],
      ['assets/playbooks/complaint-2.jpg', 'Complaint Resolution & Escalation Playbook · The six-stage resolution method'],
      ['assets/playbooks/complaint-3.jpg', 'Complaint Resolution & Escalation Playbook · Assessing impact and the escalation decision path']
    ],
    email: [
      ['assets/playbooks/email-1.jpg', 'Email & Written Support Guide · Cover'],
      ['assets/playbooks/email-2.jpg', 'Email & Written Support Guide · Anatomy of a support email'],
      ['assets/playbooks/email-3.jpg', 'Email & Written Support Guide · Reply types and templates']
    ],
    work: [
      ['assets/work/sho-deals-tracker.jpg', 'Booked-deals tracker: time zone, booking channel, lead source and days to appointment (names blurred)'],
      ['assets/work/sho-leads-tracker.jpg', 'Multi-channel lead tracker: touches by email, LinkedIn, text, call, WhatsApp and InMail (names blurred)'],
      ['assets/work/apollo-prospecting.jpg', 'Apollo prospect search: U.S. HVAC and mechanical contractor owners, 1 to 50 employees (names blurred)'],
      ['assets/work/trello-merchhaus-pipeline.jpg', 'Sales and follow-up board: new lead to meeting booked'],
      ['assets/work/trello-product-sales.jpg', 'Product sales planning board: roadmap, campaigns and sales presentation'],
      ['assets/work/hubspot-onboarding-pipeline.jpg', 'Client onboarding pipeline in HubSpot: ready for onboarding to go-live'],
      ['assets/work/onboarding-sop.jpg', 'Onboarding and new campaign clients SOP with flowchart'],
      ['assets/work/hubspot-support-dashboard.jpg', 'Customer support dashboard in HubSpot Service Hub (names blurred)'],
      ['assets/work/hubspot-tickets.jpg', 'HubSpot ticket queue with category, priority, status and resolution notes (names blurred)']
    ]
  };

  const lb = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbSet = null, lbIdx = 0, lbReturn = null;

  const lbShow = () => {
    const [src, cap] = galleries[lbSet][lbIdx];
    lbImg.src = src; lbImg.alt = cap; lbCap.textContent = `${cap}  ·  ${lbIdx + 1} / ${galleries[lbSet].length}`;
  };
  const lbOpen = (set, idx, trigger) => {
    if (!galleries[set]) return;
    lbSet = set; lbIdx = idx; lbReturn = trigger;
    const dlg = $('#caseDialog');
    (dlg.open ? dlg : document.body).appendChild(lb);
    lb.hidden = false;
    lbShow();
    document.body.style.overflow = 'hidden';
    $('[data-lb-close]', lb).focus();
  };
  const lbClose = () => {
    lb.hidden = true;
    lbImg.src = '';
    if (!$('#caseDialog').open) document.body.style.overflow = '';
    if (lbReturn) lbReturn.focus();
  };
  const lbStep = d => { const n = galleries[lbSet].length; lbIdx = (lbIdx + d + n) % n; lbShow(); };

  document.addEventListener('click', e => {
    const t = e.target.closest('[data-gallery]');
    if (t) { e.preventDefault(); lbOpen(t.dataset.gallery, +t.dataset.index || 0, t); }
  });
  $('[data-lb-close]', lb).addEventListener('click', lbClose);
  $('[data-lb-prev]', lb).addEventListener('click', () => lbStep(-1));
  $('[data-lb-next]', lb).addEventListener('click', () => lbStep(1));
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  document.addEventListener('keydown', e => {
    if (lb.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); lbClose(); }
    if (e.key === 'ArrowRight') lbStep(1);
    if (e.key === 'ArrowLeft') lbStep(-1);
  }, true);

  /* Swipe in lightbox */
  let sx = null;
  lb.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 50) lbStep(dx < 0 ? 1 : -1);
    sx = null;
  });

  /* ---------- Case study dialog ---------- */
  const dlg = $('#caseDialog'), content = $('#caseContent');
  let caseReturn = null;
  const openCase = (id, trigger) => {
    const tpl = document.getElementById(id);
    if (!tpl) return;
    content.replaceChildren(tpl.content.cloneNode(true));
    caseReturn = trigger;
    dlg.showModal();
    dlg.scrollTop = 0;
    document.body.style.overflow = 'hidden';
  };
  $$('.open-case').forEach(b => b.addEventListener('click', () => openCase(b.dataset.case, b)));
  dlg.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { dlg.close(); return; }
    if (e.target === dlg) {
      const r = dlg.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) dlg.close();
    }
  });
  dlg.addEventListener('close', () => {
    document.body.appendChild(lb);
    lb.hidden = true;
    document.body.style.overflow = '';
    if (caseReturn) caseReturn.focus();
  });

  /* ---------- Subtle parallax on hero portrait ---------- */
  const portrait = $('.hero__portrait');
  if (portrait) {
    requestAnimationFrame(() => portrait.classList.add('is-in'));
    if (!reduced && matchMedia('(pointer: fine)').matches) {
      const sig = $('.hero__sig');
      addEventListener('scroll', () => {
        const y = Math.min(scrollY, 900);
        portrait.style.translate = `0 ${y * 0.06}px`;
        if (sig) sig.style.translate = `0 ${y * -0.12}px`;
      }, { passive: true });
    }
  }
})();
