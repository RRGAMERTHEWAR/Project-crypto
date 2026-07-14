// ============================================================
// DemocracyCraft Crypto — SPA Router & App Shell (v2)
// Adds: role-based route guards, theme/i18n nav controls,
// Discord auth, forgot-password flow
// ============================================================

const App = (() => {
  let currentPage = 'home';
  let currentPageModule = null;

  const pages = {
    support: { module: () => SupportPage, title: 'Support', icon: '❓', nav: true, auth: true },
    market: { module: () => MarketPage, title: 'Market', icon: '💲', nav: true, auth: true },
    home: { module: () => HomePage, title: 'Home', icon: '🏠', nav: true },
    shop: { module: () => ShopPage, title: 'Rig Shop', icon: '⛏️', nav: true },
    dashboard: { module: () => DashboardPage, title: 'Dashboard', icon: '📊', nav: true, auth: true },
    history: { module: () => HistoryPage, title: 'History', icon: '📜', nav: true, auth: true },
    subscriptions: { module: () => SubscriptionsPage, title: 'Plans', icon: '💎', nav: true, auth: true },
    admin: { module: () => AdminPage, title: 'Admin', icon: '🛡️', nav: false, minRole: 'admin' },
  };

  function init() {
    // Initialize systems
    Theme.init();
    I18n.init();

    // Handle hash navigation
    window.addEventListener('hashchange', handleRoute);
    window.addEventListener('load', () => {
      handleRoute();
      updateNav();
    });

    // Close dropdowns on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav__user')) {
        const dropdown = document.getElementById('user-dropdown');
        if (dropdown) dropdown.classList.remove('nav__dropdown--open');
      }
      if (!e.target.closest('.lang-switcher')) {
        const langDd = document.getElementById('lang-dropdown');
        if (langDd) langDd.classList.remove('lang-dropdown--open');
      }
    });

    // Initial route
    handleRoute();
    updateNav();
  }

  function handleRoute() {
    const hash = window.location.hash.slice(1) || 'home';
    navigate(hash, false);
  }

  function navigate(page, pushHash = true) {
    if (!pages[page]) page = 'home';

    // Destroy current page
    if (currentPageModule && currentPageModule.destroy) {
      currentPageModule.destroy();
    }

    currentPage = page;
    if (pushHash) {
      window.location.hash = page;
    }

    const pageConfig = pages[page];
    currentPageModule = pageConfig.module();

    // Render page
    const content = document.getElementById('app-content');
    if (content) {
      content.classList.add('page-transition--exit');
      setTimeout(() => {
        content.innerHTML = currentPageModule.render();
        content.classList.remove('page-transition--exit');
        content.classList.add('page-transition--enter');
        setTimeout(() => content.classList.remove('page-transition--enter'), 400);

        // Initialize page
        if (currentPageModule.init) {
          currentPageModule.init();
        }

        // Update nav
        updateNav();

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }, 200);
    }

    // Update title
    document.title = `${pageConfig.title} — DemocracyCraft Crypto`;
  }

  function refreshPage() {
    const content = document.getElementById('app-content');
    if (content && currentPageModule) {
      content.innerHTML = currentPageModule.render();
      if (currentPageModule.init) {
        currentPageModule.init();
      }
    }
  }

  function updateNav() {
    const user = Auth.getCurrentUser();
    const navLinks = document.getElementById('nav-links');
    const navAuth = document.getElementById('nav-auth');
    const t = I18n.t;

    if (navLinks) {
      navLinks.innerHTML = Object.entries(pages)
        .filter(([key, config]) => {
          if (!config.nav) return false;
          // Hide admin-only pages from non-admins in nav
          if (config.minRole && (!user || !Auth.hasMinRole(config.minRole))) return false;
          return true;
        })
        .map(([key, config]) => {
          const titleKey = `nav.${key === 'subscriptions' ? 'subscriptions' : key}`;
          const title = t(titleKey) !== titleKey ? t(titleKey) : config.title;
          return `
            <a href="#${key}" class="nav__link ${currentPage === key ? 'nav__link--active' : ''}"
               onclick="App.navigate('${key}'); return false;">
              <span class="nav__link-icon">${config.icon}</span>
              <span class="nav__link-text">${title}</span>
            </a>
          `;
        }).join('');
      
      // Close the hamburger menu if it's open
      navLinks.classList.remove('nav__links--open');
    }

    if (navAuth) {
      if (user) {
        const avatarContent = user.discordAvatar
          ? `<img class="nav__avatar-img" src="${Utils.sanitizeHTML(user.discordAvatar)}" alt="" />`
          : user.username[0].toUpperCase();
        const displayName = user.discordUsername
          ? Utils.sanitizeHTML(user.discordUsername)
          : Utils.sanitizeHTML(user.username);

        navAuth.innerHTML = `
          <div class="nav__controls">
            ${Theme.renderToggle()}
            ${I18n.renderSwitcher()}
          </div>
          <div class="nav__user">
            <div class="nav__user-info" onclick="document.getElementById('user-dropdown').classList.toggle('nav__dropdown--open')">
              <div class="nav__avatar">${avatarContent}</div>
              <span class="nav__username">${displayName}</span>
              ${user.role !== 'user' ? `<span class="nav__role-badge nav__role-badge--${user.role}">${user.role}</span>` : ''}
              <span class="nav__chevron">▾</span>
            </div>
            <div class="nav__dropdown" id="user-dropdown">
              <div class="nav__dropdown-header">
                <div class="nav__dropdown-balance">${Utils.formatDC(user.walletDC)}</div>
                <div class="nav__dropdown-dcc">${Utils.formatDCC(user.walletDCC || 0)}</div>
                <div class="nav__dropdown-minecraft">MC: ${user.minecraftAccount?.username || 'Not connected'}</div>
                ${user.subscription?.tier && user.subscription.tier !== 'free' ? `<div class="nav__dropdown-plan">💎 ${user.subscription.tier.toUpperCase()} Plan</div>` : ''}
              </div>
              <a class="nav__dropdown-item" href="#dashboard" onclick="App.navigate('dashboard'); return false;">📊 ${t('nav.dashboard')}</a>
              <a class="nav__dropdown-item" href="#subscriptions" onclick="App.navigate('subscriptions'); return false;">💎 ${t('nav.subscriptions')}</a>
              <a class="nav__dropdown-item" href="#support" onclick="App.navigate('support'); return false;">❓ ${t('nav.support')}</a>
              <a class="nav__dropdown-item" href="#history" onclick="App.navigate('history'); return false;">📜 ${t('nav.history')}</a>
              ${Auth.hasMinRole('admin') ? `<a class="nav__dropdown-item" href="#admin" onclick="App.navigate('admin'); return false;">🛡️ ${t('nav.admin')}</a>` : ''}
              <hr class="nav__dropdown-divider">
              <a class="nav__dropdown-item nav__dropdown-item--danger" href="#" onclick="App.handleLogout(); return false;">🚪 ${t('nav.logout')}</a>
            </div>
          </div>
        `;
      } else {
        navAuth.innerHTML = `
          <div class="nav__controls">
            ${Theme.renderToggle()}
            ${I18n.renderSwitcher()}
          </div>
          <button class="btn btn--ghost btn--sm" onclick="App.showAuthModal('login')">${I18n.t('nav.login')}</button>
          <button class="btn btn--primary btn--sm" onclick="App.showAuthModal('signup')">${I18n.t('nav.signup')}</button>
        `;
      }
    }
  }

  function showAuthModal(mode = 'login') {
    const t = I18n.t;
    const overlay = Utils.createElement('div', 'modal-overlay modal-overlay--active');

    if (mode === 'forgot') {
      overlay.innerHTML = `
        <div class="modal auth-modal">
          <button class="modal__close" onclick="this.closest('.modal-overlay').remove()">✕</button>
          <div class="auth-modal__header">
            <div class="auth-modal__logo">🔑</div>
            <h2 class="auth-modal__title">${t('auth.reset_title')}</h2>
          </div>
          <div class="auth-modal__form">
            <div class="auth-modal__field">
              <label>${t('auth.reset_username')}</label>
              <input type="text" id="auth-reset-username" class="modal__input" placeholder="e.g. diamond_miner" autocomplete="off">
            </div>
            <div class="auth-modal__field">
              <label>${t('auth.reset_new_password')}</label>
              <input type="password" id="auth-reset-password" class="modal__input" placeholder="New password (8+ chars)"
                     onkeydown="if(event.key==='Enter') App.handleResetPassword()">
            </div>
            <div class="auth-modal__password-hint" id="password-strength-hint"></div>
            <button class="btn btn--primary btn--lg btn--full" onclick="App.handleResetPassword()">
              ${t('auth.reset_confirm')}
            </button>
          </div>
          <p class="auth-modal__footer">
            <a href="#" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('login'); return false;">${t('auth.has_account')} ${t('nav.login')}</a>
          </p>
        </div>
      `;
    } else {
      overlay.innerHTML = `
        <div class="modal auth-modal">
          <button class="modal__close" onclick="this.closest('.modal-overlay').remove()">✕</button>
          <div class="auth-modal__header">
            <div class="auth-modal__logo">⛏️</div>
            <h2 class="auth-modal__title">${mode === 'login' ? t('auth.welcome_back') : t('auth.join')}</h2>
            <p class="auth-modal__subtitle">${mode === 'login' ? t('auth.login_subtitle') : t('auth.signup_subtitle')}</p>
          </div>
          <div class="auth-modal__tabs">
            <button class="auth-modal__tab ${mode === 'login' ? 'auth-modal__tab--active' : ''}" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('login')">${t('nav.login')}</button>
            <button class="auth-modal__tab ${mode === 'signup' ? 'auth-modal__tab--active' : ''}" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('signup')">${t('nav.signup')}</button>
          </div>

          <!-- Discord Login -->
          <div class="auth-modal__discord">
            <button class="btn btn--discord btn--lg btn--full" onclick="App.handleDiscordLogin()">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
              ${t('auth.discord_login')}
            </button>
          </div>

          <div class="auth-modal__divider">
            <span>${t('auth.or_divider')}</span>
          </div>

          <div class="auth-modal__form">
            <div class="auth-modal__field">
              <label>${t('auth.username')}</label>
              <input type="text" id="auth-username" class="modal__input" placeholder="e.g. diamond_miner" autocomplete="off">
            </div>
            ${mode === 'signup' ? `
              <div class="auth-modal__field">
                <label>${t('auth.email')}</label>
                <input type="email" id="auth-email" class="modal__input" placeholder="your@email.com" autocomplete="off">
              </div>
            ` : ''}
            <div class="auth-modal__field">
              <label>${t('auth.password')}</label>
              <input type="password" id="auth-password" class="modal__input" placeholder="Enter password"
                     onkeydown="if(event.key==='Enter') App.handleAuth('${mode}')">
            </div>
            <div class="auth-modal__field">
              <label>${t('auth.minecraft')} ${mode === 'login' ? '(optional)' : ''}</label>
              <input type="text" id="auth-minecraft" class="modal__input" placeholder="e.g. Steve_123" autocomplete="off"
                     onkeydown="if(event.key==='Enter') App.handleAuth('${mode}')">
            </div>
            <button class="btn btn--primary btn--lg btn--full" onclick="App.handleAuth('${mode}')">
              ${mode === 'login' ? t('auth.login_btn') : t('auth.signup_btn')}
            </button>
          </div>
          <p class="auth-modal__footer">
            ${mode === 'login'
              ? `${t('auth.no_account')} <a href="#" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('signup'); return false;">${t('nav.signup')}</a>
                 <br><a href="#" class="auth-modal__forgot" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('forgot'); return false;">${t('auth.forgot_password')}</a>`
              : `${t('auth.has_account')} <a href="#" onclick="this.closest('.modal-overlay').remove(); App.showAuthModal('login'); return false;">${t('nav.login')}</a>`}
          </p>
        </div>
      `;
    }

    document.body.appendChild(overlay);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });

    // Focus first input
    setTimeout(() => {
      const input = overlay.querySelector('input');
      if (input) input.focus();
    }, 100);
  }

  async function handleAuth(mode) {
    const username = document.getElementById('auth-username').value;
    const password = document.getElementById('auth-password').value;
    const minecraftUsername = document.getElementById('auth-minecraft')?.value || '';
    const email = document.getElementById('auth-email')?.value || '';

    let result;
    if (mode === 'login') {
      result = await Auth.login(username, password, minecraftUsername);
    } else {
      result = await Auth.signup(username, password, minecraftUsername, email);
    }

    if (result.success) {
      document.querySelector('.modal-overlay')?.remove();
      Utils.showToast(
        mode === 'login' ? `Welcome back, ${Utils.sanitizeHTML(username)}! ⛏️` : `Account created! Here's your 1,000 DC$ bonus! 🎉`,
        'success'
      );
      updateNav();
      refreshPage();
    } else {
      Utils.showToast(result.error, 'error');
    }
  }

  function handleDiscordLogin() {
    const result = Auth.loginWithDiscord();
    if (result.success) {
      document.querySelector('.modal-overlay')?.remove();
      Utils.showToast(
        result.isNew
          ? `Welcome! Discord account linked. Here's your 1,000 DC$ bonus! 🎉`
          : `Welcome back via Discord! ⛏️`,
        'success'
      );
      updateNav();
      refreshPage();
    } else {
      Utils.showToast(result.error, 'error');
    }
  }

  async function handleResetPassword() {
    const username = document.getElementById('auth-reset-username').value;
    const newPassword = document.getElementById('auth-reset-password').value;

    const result = await Auth.resetPassword(username, newPassword);
    if (result.success) {
      document.querySelector('.modal-overlay')?.remove();
      Utils.showToast(I18n.t('auth.reset_success'), 'success');
    } else {
      Utils.showToast(result.error, 'error');
    }
  }

  function handleLogout() {
    Auth.logout();
    Mining.stopMining();
    updateNav();
    navigate('home');
    Utils.showToast('Logged out successfully.', 'info');
  }

  return {
    init,
    navigate,
    refreshPage,
    updateNav,
    showAuthModal,
    handleAuth,
    handleDiscordLogin,
    handleResetPassword,
    handleLogout,
  };
})();

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
