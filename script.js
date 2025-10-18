// Preloader
window.addEventListener('load', () => {
  const preloader = document.getElementById('preloader');
  requestAnimationFrame(() => {
    setTimeout(() => {
      preloader.classList.add('hidden');
      setTimeout(() => preloader.remove(), 500);
    }, 800);
  });
});

// Animaciones al hacer scroll
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });

  document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));
} else {
  document.querySelectorAll('.fade-up').forEach(el => el.classList.add('visible'));
}

// Modo oscuro
const darkModeToggle = document.getElementById('darkModeToggle');
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
let isDark = localStorage.getItem('darkMode') === 'true' || 
            (localStorage.getItem('darkMode') === null && prefersDark);

const setTheme = (dark) => {
  if (dark) {
    document.documentElement.setAttribute('data-theme', 'dark');
    darkModeToggle.textContent = '☀️';
    darkModeToggle.setAttribute('aria-label', 'Cambiar a modo claro');
  } else {
    document.documentElement.removeAttribute('data-theme');
    darkModeToggle.textContent = '🌙';
    darkModeToggle.setAttribute('aria-label', 'Cambiar a modo oscuro');
  }
  localStorage.setItem('darkMode', dark);
};

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (localStorage.getItem('darkMode') === null) setTheme(e.matches);
});

setTheme(isDark);
darkModeToggle.addEventListener('click', () => {
  isDark = !isDark;
  setTheme(isDark);
});

// Formulario
const contactForm = document.getElementById('contactForm');
const formMessage = document.getElementById('formMessage');

if (contactForm) {
  const inputs = contactForm.querySelectorAll('input, textarea');

  const validateField = (field) => {
    let isValid = true;
    let errorMessage = '';

    if (field.type === 'email' && field.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(field.value)) {
        isValid = false;
        errorMessage = 'Por favor, introduce un email válido';
      }
    }

    if (field.hasAttribute('required') && !field.value.trim()) {
      isValid = false;
      errorMessage = 'Este campo es obligatorio';
    }

    if (isValid) {
      field.classList.remove('invalid');
      field.classList.add('valid');
      const existingError = field.parentNode.querySelector('.field-error');
      if (existingError) existingError.remove();
    } else {
      field.classList.remove('valid');
      field.classList.add('invalid');
      const existingError = field.parentNode.querySelector('.field-error');
      if (existingError) existingError.remove();
      if (errorMessage) {
        const errorElement = document.createElement('span');
        errorElement.className = 'field-error';
        errorElement.textContent = errorMessage;
        field.parentNode.appendChild(errorElement);
      }
    }
    return isValid;
  };

  inputs.forEach(input => {
    input.addEventListener('blur', () => validateField(input));
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) validateField(input);
    });
  });

  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const isFormValid = [...inputs].every(validateField);
    if (!isFormValid) {
      formMessage.textContent = 'Por favor, corrige los errores en el formulario.';
      formMessage.className = 'form-message error';
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const originalText = submitButton.textContent;
    submitButton.textContent = 'Enviando...';
    submitButton.disabled = true;

    try {
      const formData = new FormData(contactForm);
      const response = await fetch(contactForm.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(Object.fromEntries(formData))
      });

      if (response.ok) {
        formMessage.textContent = '¡Mensaje enviado con éxito! 🎉';
        formMessage.className = 'form-message success';
        contactForm.reset();
        inputs.forEach(input => {
          input.classList.remove('valid', 'invalid');
          const err = input.parentNode.querySelector('.field-error');
          if (err) err.remove();
        });
      } else throw new Error('Error al enviar');
    } catch (error) {
      formMessage.textContent = 'Hubo un error. Por favor, inténtalo de nuevo.';
      formMessage.className = 'form-message error';
    } finally {
      submitButton.textContent = originalText;
      submitButton.disabled = false;
    }
  });

  // Scroll suave
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        const headerHeight = document.querySelector('header').offsetHeight;
        const top = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}