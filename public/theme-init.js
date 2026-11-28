(function initLexiPairTheme() {
  try {
    if (window.localStorage.getItem('lexipair_theme_v1') === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.dataset.theme = 'dark';
    }
  } catch {
    // Ignore storage access errors in restricted browsing contexts
  }
})();
