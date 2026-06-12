/* ============================================================
   mubashir.dev — interactivity
   ============================================================ */

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- nav: scrolled state + mobile menu + active link ---------- */
const navbar = document.getElementById('navbar');
const burger = document.getElementById('hamburger');
const navLinks = document.getElementById('nav-links');

window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 30);
}, { passive: true });

burger.addEventListener('click', () => {
  const open = navLinks.classList.toggle('open');
  burger.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', open);
});
navLinks.querySelectorAll('a').forEach(a =>
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    burger.classList.remove('open');
    burger.setAttribute('aria-expanded', 'false');
  })
);

// highlight nav link of section in view
const sections = document.querySelectorAll('section[id], header[id]');
const linkMap = {};
navLinks.querySelectorAll('a[href^="#"]').forEach(a => {
  linkMap[a.getAttribute('href').slice(1)] = a;
});
const navObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && linkMap[e.target.id]) {
      navLinks.querySelectorAll('a').forEach(a => a.classList.remove('active'));
      linkMap[e.target.id].classList.add('active');
    }
  });
}, { rootMargin: '-40% 0px -55% 0px' });
sections.forEach(s => navObserver.observe(s));

/* ---------- 3D tilt cards ---------- */
const MAX_TILT = 7; // degrees

document.querySelectorAll('.tilt-card').forEach(card => {
  if (prefersReducedMotion) return;

  card.addEventListener('mousemove', e => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width;
    const py = y / rect.height;

    const rotY = (px - 0.5) * 2 * MAX_TILT;
    const rotX = (0.5 - py) * 2 * MAX_TILT;

    card.style.transform =
      `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateZ(6px)`;

    // glare position
    card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
    card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
  });
});

/* ---------- hero cube: drag to rotate ---------- */
const cube = document.getElementById('cube');
const cubeZone = document.getElementById('cube-zone');

if (cube && cubeZone && !prefersReducedMotion) {
  let dragging = false;
  let lastX = 0, lastY = 0;
  let rotX = -18, rotY = 0;

  const startDrag = (x, y) => {
    dragging = true;
    lastX = x; lastY = y;
    cube.classList.add('dragging');
    // capture current animated rotation roughly by freezing
    cube.style.animation = 'none';
    cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  };
  const moveDrag = (x, y) => {
    if (!dragging) return;
    rotY += (x - lastX) * 0.5;
    rotX -= (y - lastY) * 0.5;
    rotX = Math.max(-80, Math.min(80, rotX));
    lastX = x; lastY = y;
    cube.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  };
  const endDrag = () => {
    dragging = false;
    cube.classList.remove('dragging');
  };

  cubeZone.addEventListener('mousedown', e => { e.preventDefault(); startDrag(e.clientX, e.clientY); });
  window.addEventListener('mousemove', e => moveDrag(e.clientX, e.clientY), { passive: true });
  window.addEventListener('mouseup', endDrag);

  cubeZone.addEventListener('touchstart', e => startDrag(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  window.addEventListener('touchmove', e => { if (dragging) moveDrag(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  window.addEventListener('touchend', endDrag);

  cubeZone.style.cursor = 'grab';
}

/* ---------- subtle hero parallax on mouse ---------- */
if (!prefersReducedMotion) {
  const chips = document.querySelectorAll('.float-chip');
  const orbs = document.querySelectorAll('.orb');
  window.addEventListener('mousemove', e => {
    const nx = (e.clientX / window.innerWidth - 0.5);
    const ny = (e.clientY / window.innerHeight - 0.5);
    chips.forEach((c, i) => {
      const depth = (i + 1) * 6;
      c.style.translate = `${nx * depth}px ${ny * depth}px`;
    });
    orbs.forEach((o, i) => {
      const depth = (i + 1) * 14;
      o.style.translate = `${nx * depth}px ${ny * depth}px`;
    });
  }, { passive: true });
}

/* ---------- scroll reveal + skill meters + counters ---------- */
const revealTargets = document.querySelectorAll('.skill-card, .project-card, .about-points .point, .terminal, .contact-panel');
revealTargets.forEach(el => el.classList.add('reveal-up'));

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');

    // animate skill meter inside
    const meter = e.target.querySelector('.meter');
    if (meter) meter.classList.add('animated');

    revealObserver.unobserve(e.target);
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => revealObserver.observe(el));

// animated counters in hero stats
const counters = document.querySelectorAll('.stat-num');
const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const isFloat = String(el.dataset.count).includes('.');
    const duration = 1400;
    const start = performance.now();

    const tick = now => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = (isFloat ? val.toFixed(1) : Math.round(val)) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.6 });
counters.forEach(c => counterObserver.observe(c));

/* ---------- project filters ---------- */
const filterBtns = document.querySelectorAll('.filter-btn');
const projectCards = document.querySelectorAll('.project-card');

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const filter = btn.dataset.filter;

    projectCards.forEach(card => {
      const match = filter === 'all' || card.dataset.cat === filter;
      card.classList.toggle('hidden', !match);
      if (match) {
        card.classList.remove('fade-in');
        void card.offsetWidth; // restart animation
        card.classList.add('fade-in');
      }
    });
  });
});

/* ---------- contact form validation ---------- */
const form = document.getElementById('contact-form');
if (form) {
  const status = form.querySelector('.form-status');

  const validators = {
    name: v => v.trim().length >= 2 || 'Please enter your name.',
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || 'Please enter a valid email address.',
    message: v => v.trim().length >= 10 || 'Tell me a bit more — at least 10 characters.'
  };

  const validateField = input => {
    const rule = validators[input.name];
    const result = rule(input.value);
    const errEl = input.closest('.field').querySelector('.err');
    if (result === true) {
      input.classList.remove('invalid');
      errEl.textContent = '';
      return true;
    }
    input.classList.add('invalid');
    errEl.textContent = result;
    return false;
  };

  form.querySelectorAll('input, textarea').forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(input);
    });
  });

  form.addEventListener('submit', e => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input, textarea')];
    const allValid = fields.map(validateField).every(Boolean);
    if (!allValid) return;

    // No backend wired up — open the user's mail client with the message pre-filled.
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();
    const subject = encodeURIComponent(`Project inquiry from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:hello@example.com?subject=${subject}&body=${body}`;
    status.textContent = 'Opening your email client…';
    form.reset();
  });
}

/* ---------- footer year ---------- */
document.getElementById('year').textContent = new Date().getFullYear();