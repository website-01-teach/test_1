document.addEventListener('DOMContentLoaded', function () {
  initTypewriter();
  initParticles();
  initScrollReveal();
  initAppointmentForm();
});

/* ---------------- Typewriter heading ---------------- */
function initTypewriter() {
  const el = document.getElementById('typewriter');
  if (!el) return;

  const fullText = el.getAttribute('data-text') || el.textContent;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  el.textContent = '';

  if (prefersReducedMotion) {
    el.textContent = fullText;
    return;
  }

  el.classList.add('typewriter-cursor');

  let i = 0;
  function type() {
    if (i <= fullText.length) {
      el.textContent = fullText.slice(0, i);
      i++;
      setTimeout(type, 55);
    } else {
      el.classList.remove('typewriter-cursor');
    }
  }
  type();
}

/* ---------------- Floating particles (canvas) ---------------- */
function initParticles() {
  const canvas = document.getElementById('particlesCanvas');
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) return;

  const ctx = canvas.getContext('2d');
  const hero = canvas.closest('.hero');
  let width, height, particles;

  function resize() {
    width = canvas.width = hero.offsetWidth;
    height = canvas.height = hero.offsetHeight;
  }

  function createParticles() {
    const count = Math.min(70, Math.max(24, Math.floor(width / 18)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: Math.random() * 2.4 + 0.8,
      speedY: Math.random() * 0.55 + 0.15,
      speedX: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.5 + 0.15
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${p.opacity})`;
      ctx.fill();

      p.y -= p.speedY;
      p.x += p.speedX;

      if (p.y < -10) {
        p.y = height + 10;
        p.x = Math.random() * width;
      }
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;
    }
    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      createParticles();
    }, 150);
  });
}

/* ---------------- Scroll-triggered fade-ins ---------------- */
function initScrollReveal() {
  const revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: '0px 0px -50px 0px' }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ---------------- Appointment form (unchanged behavior) ---------------- */
function initAppointmentForm() {
  const form = document.getElementById('appointmentForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = document.getElementById('btnText');
  const btnSpinner = document.getElementById('btnSpinner');
  const formMessage = document.getElementById('formMessage');

  if (!form) return;

  form.addEventListener('submit', async function (e) {
    e.preventDefault();

    // Show loading state
    submitBtn.disabled = true;
    btnText.classList.add('hidden');
    btnSpinner.classList.remove('hidden');
    formMessage.style.display = 'none';
    formMessage.className = 'form-message';

    // Get form data
    const formData = {
      fullName: document.getElementById('fullName').value.trim(),
      email: document.getElementById('email').value.trim(),
      phone: document.getElementById('phone').value.trim(),
      serviceInterest: document.getElementById('serviceInterest').value,
      message: document.getElementById('message').value.trim()
    };

    try {
      // Use absolute URL for Vercel
      const apiUrl = window.location.origin + '/api/appointment';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      const data = await response.json();

      if (response.ok) {
        formMessage.textContent = '✅ Appointment request submitted successfully! We will contact you soon.';
        formMessage.classList.add('success');
        form.reset();
      } else {
        formMessage.textContent = '❌ ' + (data.error || 'Something went wrong. Please try again.');
        formMessage.classList.add('error');
      }
    } catch (error) {
      console.error('Error:', error);
      formMessage.textContent = '❌ Network error. Please check your connection and try again.';
      formMessage.classList.add('error');
    } finally {
      // Reset button state
      submitBtn.disabled = false;
      btnText.classList.remove('hidden');
      btnSpinner.classList.add('hidden');
    }
  });
}
