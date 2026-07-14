// ============================================================
// DemocracyCraft Crypto — Theme System (Dark / Light Mode)
// ============================================================

const Theme = (() => {
  const STORAGE_KEY = 'dcc_theme';
  const TRANSITION_MS = 300;

  // 'dark' | 'light'
  function getSystemPreference() {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  function getSavedTheme() {
    return localStorage.getItem(STORAGE_KEY);
  }

  function get() {
    return getSavedTheme() || getSystemPreference();
  }

  function apply(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    // Update meta theme-color for mobile browsers
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'light' ? '#f0f4f8' : '#060a13');
    }
  }

  function set(theme) {
    localStorage.setItem(STORAGE_KEY, theme);
    document.documentElement.classList.add('theme-transitioning');
    apply(theme);
    setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, TRANSITION_MS);
  }

  function toggle() {
    const current = get();
    const next = current === 'dark' ? 'light' : 'dark';
    set(next);
    return next;
  }

  // Render the toggle button (used in nav)
  function renderToggle() {
    const current = get();
    const icon = current === 'dark' ? '☀️' : '🌙';
    const label = current === 'dark' ? 'Light Mode' : 'Dark Mode';
    return `<button class="theme-toggle" onclick="Theme.toggle(); App.updateNav();" aria-label="${label}" title="${label}">${icon}</button>`;
  }

  // Initialize on load
  function init() {
    apply(get());

    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: light)').addEventListener('change', (e) => {
      // Only auto-switch if user hasn't explicitly set a preference
      if (!getSavedTheme()) {
        apply(e.matches ? 'light' : 'dark');
      }
    });
  }

  return { get, set, toggle, apply, init, renderToggle };
})();
