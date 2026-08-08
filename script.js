document.addEventListener('DOMContentLoaded', () => {

  /* ---------- mobile nav toggle ---------- */
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => {
      const open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.querySelectorAll('a').forEach(a => {
      a.addEventListener('click', () => {
        links.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ---------- nav: smooth scroll to section, filling the viewport ----------
     Sections are tall (min-height ~100vh, see CSS) so scrolling to one puts
     it front-and-center with barely anything else visible, without hard
     hiding the rest of the page. */
  const pageSections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-links a');

  function scrollToSection(id) {
    const target = document.getElementById(id === 'top' ? 'hero' : id);
    if (!target) return;
    // Show this section's content right away instead of waiting for the
    // scroll-reveal observer to notice it — fixes text/buttons staying
    // invisible when you jump straight to a section via a nav/button click.
    target.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  document.querySelectorAll('a[href^="#"]').forEach(a => {
    const targetId = a.getAttribute('href').slice(1);
    if (!targetId || !document.getElementById(targetId === 'top' ? 'hero' : targetId)) return;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToSection(targetId);
    });
  });

  /* ---------- active nav link on scroll ---------- */
  if (pageSections.length && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(a => a.classList.toggle('active', a.dataset.section === id));
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    pageSections.forEach(s => navObserver.observe(s));
  }

  /* ---------- scroll reveal ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ---------- project card "Details" toggle ---------- */
  const detailButtons = document.querySelectorAll('.details-btn');
  detailButtons.forEach(btn => {
    const details = btn.nextElementSibling; // .pc-details sits right after the button
    if (!details || !details.classList.contains('pc-details')) return;

    btn.addEventListener('click', () => {
      const isOpen = details.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      btn.querySelector('.chev').textContent = isOpen ? '⌃' : '⌄';
    });
  });

  /* ---------- project filter pills ---------- */
  const filterPills = document.querySelectorAll('.filter-pill');
  const projectCards = document.querySelectorAll('.project-card');
  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      const filter = pill.dataset.filter;
      projectCards.forEach(card => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden-filter', !match);
      });
    });
  });

  /* ---------- project track scroll arrows ---------- */
  const track = document.getElementById('projectTrack');
  const scrollLeftBtn = document.querySelector('.scroll-arrow.left');
  const scrollRightBtn = document.querySelector('.scroll-arrow.right');
  if (track && scrollLeftBtn && scrollRightBtn) {
    const scrollByAmount = () => Math.min(track.clientWidth * 0.8, 420);
    scrollLeftBtn.addEventListener('click', () => track.scrollBy({ left: -scrollByAmount(), behavior: 'smooth' }));
    scrollRightBtn.addEventListener('click', () => track.scrollBy({ left: scrollByAmount(), behavior: 'smooth' }));
  }

  /* ---------- lightbox: click a project image to view the gallery ---------- */
  const lightbox = document.getElementById('lightbox');
  if (lightbox) {
    const lbImg = document.getElementById('lightboxImg');
    const lbCounter = document.getElementById('lightboxCounter');
    const lbTitle = document.getElementById('lightboxTitle');
    const lbTag = document.getElementById('lightboxTag');
    const lbDesc = document.getElementById('lightboxDesc');
    const lbTags = document.getElementById('lightboxTags');
    const lbPrev = lightbox.querySelector('.lightbox-nav.prev');
    const lbNext = lightbox.querySelector('.lightbox-nav.next');

    let currentImages = [];
    let currentIndex = 0;

    function renderImage() {
      lbImg.src = currentImages[currentIndex];
      const multi = currentImages.length > 1;
      lbPrev.hidden = !multi;
      lbNext.hidden = !multi;
      lbCounter.textContent = multi ? `${currentIndex + 1} / ${currentImages.length}` : '';
    }

    function openLightbox(trigger) {
      const card = trigger.closest('.project-card');
      if (!card) return;

      try {
        currentImages = JSON.parse(trigger.dataset.images || '[]');
      } catch (err) {
        currentImages = [];
      }
      if (!currentImages.length) currentImages = [trigger.getAttribute('src')];
      currentIndex = 0;

      const title = card.querySelector('h3')?.textContent || '';
      const tag = card.querySelector('.status-pill')?.textContent || '';
      const desc = card.querySelector('.work-desc')?.textContent || '';
      const pills = card.querySelectorAll('.pc-details .skill-pill');

      lbTitle.textContent = title;
      lbTag.textContent = tag;
      lbDesc.textContent = desc;
      lbTags.innerHTML = '';
      pills.forEach(p => {
        const span = document.createElement('span');
        span.className = 'skill-pill';
        span.textContent = p.textContent;
        lbTags.appendChild(span);
      });

      renderImage();
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    document.querySelectorAll('.lightbox-trigger').forEach(img => {
      img.addEventListener('click', () => openLightbox(img));
    });

    lightbox.querySelectorAll('[data-close]').forEach(el => el.addEventListener('click', closeLightbox));
    lightbox.querySelector('.lightbox-close').addEventListener('click', closeLightbox);
    lbPrev.addEventListener('click', () => {
      currentIndex = (currentIndex - 1 + currentImages.length) % currentImages.length;
      renderImage();
    });
    lbNext.addEventListener('click', () => {
      currentIndex = (currentIndex + 1) % currentImages.length;
      renderImage();
    });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') lbPrev.click();
      if (e.key === 'ArrowRight') lbNext.click();
    });
  }

  /* ---------- contact form -> mailto ---------- */
  const form = document.getElementById('contact-form');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const to = form.dataset.toEmail || 'youremail@example.com';
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const message = form.message.value.trim();
      const subject = encodeURIComponent(`Portfolio contact from ${name}`);
      const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
      window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    });
  }

});