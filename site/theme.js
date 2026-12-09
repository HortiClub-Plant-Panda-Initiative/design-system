(function () {
  var root = document.documentElement;
  var buttons = document.querySelectorAll('[data-set-theme]');
  function apply(t) {
    root.setAttribute('data-theme', t);
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.setTheme === t)); });
  }
  var saved = null;
  try { saved = localStorage.getItem('np-theme'); } catch (e) {}
  apply(saved || root.getAttribute('data-theme') || 'light');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      apply(b.dataset.setTheme);
      try { localStorage.setItem('np-theme', b.dataset.setTheme); } catch (e) {}
    });
  });
})();
