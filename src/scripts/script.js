// Theme toggle and scroll-to-top logic
(function() {
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) {}
    var icon = document.querySelector('#themeToggle i');
    if (icon) {
      icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
  }

  function initTheme() {
    var current = document.documentElement.getAttribute('data-theme');
    if (!current) {
      try {
        var stored = localStorage.getItem('theme');
        if (stored) current = stored;
      } catch (e) {}
      if (!current && window.matchMedia) {
        current = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      }
      setTheme(current || 'light');
    } else {
      setTheme(current);
    }
  }

  function initToggle() {
    var btn = document.getElementById('themeToggle');
    if (!btn) return;
    btn.addEventListener('click', function() {
      var theme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(theme);
    });
  }

  function initScrollTop() {
    var btn = document.getElementById('scrollTopBtn');
    if (!btn) return;
    window.addEventListener('scroll', function() {
      var show = window.pageYOffset > 250;
      if (show) btn.classList.add('show'); else btn.classList.remove('show');
    }, { passive: true });
    btn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initToggle();
    initScrollTop();
  });
})();

