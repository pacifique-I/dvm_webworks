document.addEventListener('DOMContentLoaded', () => {
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', () => {
      navToggle.classList.toggle('open');
      navLinks.classList.toggle('open');
    });

    document.querySelectorAll('.nav-links a').forEach(link => {
      link.addEventListener('click', () => {
        navToggle.classList.remove('open');
        navLinks.classList.remove('open');
      });
    });
  }

  const emailEndpoint = 'https://formsubmit.co/ajax/cd209d3e049cd75e9e2244302eb00728';

  function validateField(id, errorId) {
    const field = document.getElementById(id);
    const error = document.getElementById(errorId);
    if (!field) return true;
    const valid = field.checkValidity();
    if (error) {
      error.classList.toggle('show', !valid);
    }
    return valid;
  }

  function handleFormSubmit(formId, successId, fields) {
    const form = document.getElementById(formId);
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      let allValid = true;
      fields.forEach(([fieldId, errorId]) => {
        if (!validateField(fieldId, errorId)) allValid = false;
      });

      if (!allValid) return;

      const submitBtn = form.querySelector('.btn-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending...';
      }

      const formData = new FormData(form);
      const data = {};
      formData.forEach((value, key) => { data[key] = value; });

      try {
        const res = await fetch(emailEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data),
        });

        if (res.ok) {
          const success = document.getElementById(successId);
          if (success) success.classList.add('show');
          form.reset();
        } else {
          alert('Failed to send. Please try again or email us directly at support.webworks@dvm.rw.');
        }
      } catch {
        alert('Network error. Please check your connection or email us at support.webworks@dvm.rw.');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = formId === 'quickForm' ? 'Send Message' : 'Submit Inquiry';
        }
      }
    });

    fields.forEach(([fieldId, errorId]) => {
      const field = document.getElementById(fieldId);
      if (field) {
        field.addEventListener('input', () => validateField(fieldId, errorId));
        field.addEventListener('blur', () => validateField(fieldId, errorId));
      }
    });
  }

  handleFormSubmit('quickForm', 'quickSuccess', [
    ['quickName', 'quickNameError'],
    ['quickEmail', 'quickEmailError'],
    ['quickMessage', 'quickMsgError'],
  ]);

  handleFormSubmit('projectForm', 'projSuccess', [
    ['projName', 'projNameError'],
    ['projEmail', 'projEmailError'],
    ['projType', 'projTypeError'],
    ['projDescription', 'projDescError'],
  ]);

  // Project filtering
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  if (filterBtns.length && projectCards.length) {
    filterBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;

        projectCards.forEach(card => {
          if (filter === 'all' || card.dataset.status === filter) {
            card.style.display = '';
          } else {
            card.style.display = 'none';
          }
        });
      });
    });
  }

  // Counter animation
  const statNumbers = document.querySelectorAll('.stat-number');
  if (statNumbers.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.dataset.count, 10);
          let current = 0;
          const suffix = el.dataset.count.includes('%') ? '%' : '';
          const increment = Math.ceil(target / 40);

          const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
              current = target;
              clearInterval(timer);
            }
            el.textContent = current + suffix;
          }, 30);

          observer.unobserve(el);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(el => observer.observe(el));
  }
});
