// ============================================================
// DemocracyCraft Crypto — Home Page (v2)
// Adds: countdown banner, newsletter form, canvas particles, i18n
// ============================================================

const HomePage = (() => {

  let statsInterval = null;
  let countdownInterval = null;

  function render() {
    const t = I18n.t;
    const siteConfig = Store.getSiteConfig();

    return `
      ${renderAnnouncementBanner(siteConfig)}
      ${renderCountdownBanner(siteConfig)}

      <section class="hero">
        <div class="hero__particles" id="hero-particles"></div>
        <div class="hero__content">
          <div class="hero__badge">${t('hero.badge')}</div>
          <h1 class="hero__title">
            <span class="hero__title-line">${t('hero.title_1')}</span>
            <span class="hero__title-line hero__title-line--accent">${t('hero.title_2')}</span>
          </h1>
          <p class="hero__subtitle">${t('hero.subtitle')}</p>
          <div class="hero__actions">
            <button class="btn btn--primary btn--lg" onclick="App.navigate('shop')">
              <span class="btn__icon">⛏️</span> ${t('hero.cta_shop')}
            </button>
            <button class="btn btn--ghost btn--lg" onclick="App.navigate('dashboard')">
              <span class="btn__icon">📊</span> ${t('hero.cta_dash')}
            </button>
          </div>
        </div>
        <div class="hero__glow"></div>
      </section>

      <section class="stats-ticker" id="stats-ticker">
        <div class="stats-ticker__item">
          <span class="stats-ticker__icon">👥</span>
          <div>
            <div class="stats-ticker__value" id="stat-players">--</div>
            <div class="stats-ticker__label">${t('stats.players')}</div>
          </div>
        </div>
        <div class="stats-ticker__item">
          <span class="stats-ticker__icon">⛏️</span>
          <div>
            <div class="stats-ticker__value" id="stat-mined">--</div>
            <div class="stats-ticker__label">${t('stats.mined')}</div>
          </div>
        </div>
        <div class="stats-ticker__item">
          <span class="stats-ticker__icon">🖥️</span>
          <div>
            <div class="stats-ticker__value" id="stat-rigs">--</div>
            <div class="stats-ticker__label">${t('stats.rigs')}</div>
          </div>
        </div>
        <div class="stats-ticker__item">
          <span class="stats-ticker__icon">💰</span>
          <div>
            <div class="stats-ticker__value" id="stat-rate">--</div>
            <div class="stats-ticker__label">${t('stats.rate')}</div>
          </div>
        </div>
      </section>

      <section class="features">
        <h2 class="section-title">${t('how.title')}</h2>
        <p class="section-subtitle">${t('how.subtitle')}</p>
        <div class="features__grid">
          <div class="feature-card" style="--delay: 0.1s">
            <div class="feature-card__icon-wrap feature-card__icon-wrap--green">
              <span class="feature-card__icon">🛒</span>
            </div>
            <h3 class="feature-card__title">${t('how.step1_title')}</h3>
            <p class="feature-card__text">${t('how.step1_text')}</p>
          </div>
          <div class="feature-card" style="--delay: 0.2s">
            <div class="feature-card__icon-wrap feature-card__icon-wrap--purple">
              <span class="feature-card__icon">⛏️</span>
            </div>
            <h3 class="feature-card__title">${t('how.step2_title')}</h3>
            <p class="feature-card__text">${t('how.step2_text')}</p>
          </div>
          <div class="feature-card" style="--delay: 0.3s">
            <div class="feature-card__icon-wrap feature-card__icon-wrap--blue">
              <span class="feature-card__icon">💰</span>
            </div>
            <h3 class="feature-card__title">${t('how.step3_title')}</h3>
            <p class="feature-card__text">${t('how.step3_text')}</p>
          </div>
        </div>
      </section>

      <section class="rig-preview">
        <h2 class="section-title">${t('rigs.title')}</h2>
        <p class="section-subtitle">${t('rigs.subtitle')}</p>
        <div class="rig-preview__grid">
          ${Store.getRigCatalog().map(rig => `
            <div class="rig-preview__card" style="--rig-color: ${rig.color}">
              <div class="rig-preview__tier">Tier ${rig.tier}</div>
              <div class="rig-preview__emoji">${rig.emoji}</div>
              <h3 class="rig-preview__name">${Utils.sanitizeHTML(rig.name)}</h3>
              <div class="rig-preview__stat">
                <span>${Utils.formatHashRate(rig.hashRate)}</span>
                <span>${Utils.formatDC(rig.price)}</span>
              </div>
            </div>
          `).join('')}
        </div>
        <div class="rig-preview__cta">
          <button class="btn btn--primary btn--lg" onclick="App.navigate('shop')">
            ${t('rigs.view_all')}
          </button>
        </div>
      </section>

      <section class="server-info">
        <div class="server-info__card">
          <div class="server-info__left">
            <h2 class="server-info__title">${t('server.title')}</h2>
            <p class="server-info__text">${t('server.text')}</p>
            <div class="server-info__ip">
              <span class="server-info__ip-label">${t('server.ip_label')}</span>
              <code class="server-info__ip-value" onclick="navigator.clipboard.writeText('play.democracycraft.net'); Utils.showToast('${t('server.copied')}', 'success')">
                play.democracycraft.net
              </code>
              <span class="server-info__copy-hint">${t('server.copy_hint')}</span>
            </div>
          </div>
          <div class="server-info__right">
            <div class="server-info__logo">🏛️</div>
          </div>
        </div>
      </section>

      <!-- Newsletter Signup -->
      <section class="newsletter-section">
        <div class="newsletter-card">
          <div class="newsletter-card__icon">📬</div>
          <h2 class="newsletter-card__title">${t('newsletter.title')}</h2>
          <p class="newsletter-card__subtitle">${t('newsletter.subtitle')}</p>
          <div class="newsletter-card__form">
            <input type="email" id="newsletter-email" class="modal__input newsletter-card__input"
                   placeholder="${t('newsletter.placeholder')}"
                   onkeydown="if(event.key==='Enter') HomePage.subscribeNewsletter()">
            <button class="btn btn--primary" onclick="HomePage.subscribeNewsletter()">
              ${t('newsletter.btn')}
            </button>
          </div>
        </div>
      </section>

      <section class="partners-section">
        <h2 class="section-title">${t('partners.title')}</h2>
        <p class="section-subtitle">${t('partners.subtitle')}</p>
        <div class="partners-grid">
          ${Store.getPartners().map(partner => `
            <article class="partner-card" style="--partner-color: ${partner.color || '#00E676'}">
              <div class="partner-card__top">
                <div>
                  <span class="partner-card__tag">${Utils.sanitizeHTML(partner.tag || 'Partner')}</span>
                  <h3>${Utils.sanitizeHTML(partner.name)}</h3>
                </div>
              </div>
              <p>${Utils.sanitizeHTML(partner.description || 'Partner community link.')}</p>
              <div class="partner-card__actions">
                <a class="btn btn--sm btn--primary" href="${Utils.sanitizeHTML(partner.discordUrl || '#')}" target="_blank" rel="noopener">Discord</a>
                <a class="btn btn--sm btn--ghost" href="${Utils.sanitizeHTML(partner.websiteUrl || '#')}" target="_blank" rel="noopener">Website</a>
              </div>
            </article>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderAnnouncementBanner(config) {
    if (!config.announcementBanner?.enabled || !config.announcementBanner?.text) return '';
    const b = config.announcementBanner;
    return `
      <div class="announcement-banner announcement-banner--${b.type || 'info'}">
        <div class="announcement-banner__content">
          <span class="announcement-banner__icon">${b.type === 'warning' ? '⚠️' : b.type === 'success' ? '✅' : 'ℹ️'}</span>
          <span>${Utils.sanitizeHTML(b.text)}</span>
          ${b.link ? `<a href="${Utils.sanitizeHTML(b.link)}" target="_blank" rel="noopener" class="announcement-banner__link">Learn More →</a>` : ''}
        </div>
        <button class="announcement-banner__close" onclick="this.parentElement.remove()">✕</button>
      </div>
    `;
  }

  function renderCountdownBanner(config) {
    if (!config.countdownEvent?.enabled || !config.countdownEvent?.targetDate) return '';
    const ev = config.countdownEvent;
    return `
      <div class="countdown-banner" id="countdown-banner">
        <div class="countdown-banner__content">
          <div class="countdown-banner__title">${Utils.sanitizeHTML(ev.title)}</div>
          ${ev.description ? `<div class="countdown-banner__desc">${Utils.sanitizeHTML(ev.description)}</div>` : ''}
          <div class="countdown-banner__timer" id="countdown-timer">
            <div class="countdown-banner__unit"><span id="cd-days">00</span><small>${I18n.t('countdown.days')}</small></div>
            <div class="countdown-banner__sep">:</div>
            <div class="countdown-banner__unit"><span id="cd-hours">00</span><small>${I18n.t('countdown.hours')}</small></div>
            <div class="countdown-banner__sep">:</div>
            <div class="countdown-banner__unit"><span id="cd-mins">00</span><small>${I18n.t('countdown.minutes')}</small></div>
            <div class="countdown-banner__sep">:</div>
            <div class="countdown-banner__unit"><span id="cd-secs">00</span><small>${I18n.t('countdown.seconds')}</small></div>
          </div>
        </div>
      </div>
    `;
  }

  function updateCountdown() {
    const config = Store.getSiteConfig();
    if (!config.countdownEvent?.enabled || !config.countdownEvent?.targetDate) return;

    const target = new Date(config.countdownEvent.targetDate).getTime();
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      const timer = document.getElementById('countdown-timer');
      if (timer) timer.innerHTML = `<div class="countdown-banner__expired">${I18n.t('countdown.expired')}</div>`;
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const secs = Math.floor((diff % (1000 * 60)) / 1000);

    const el = (id) => document.getElementById(id);
    if (el('cd-days')) el('cd-days').textContent = String(days).padStart(2, '0');
    if (el('cd-hours')) el('cd-hours').textContent = String(hours).padStart(2, '0');
    if (el('cd-mins')) el('cd-mins').textContent = String(mins).padStart(2, '0');
    if (el('cd-secs')) el('cd-secs').textContent = String(secs).padStart(2, '0');
  }

  function subscribeNewsletter() {
    const input = document.getElementById('newsletter-email');
    if (!input) return;

    const email = input.value.trim();
    if (!Utils.validateEmail(email)) {
      Utils.showToast(I18n.t('newsletter.invalid'), 'error');
      return;
    }

    const result = Store.addNewsletterEmail(email);
    if (result.success) {
      Utils.showToast(I18n.t('newsletter.success'), 'success');
      input.value = '';
    } else {
      Utils.showToast(I18n.t('newsletter.already'), 'info');
    }
  }

  function init() {
    updateStats();
    statsInterval = setInterval(updateStats, 3000);

    // Canvas particles (replaces CSS particles)
    Particles.init('hero-particles');

    // Countdown
    updateCountdown();
    countdownInterval = setInterval(updateCountdown, 1000);

    animateOnScroll();
  }

  function destroy() {
    if (statsInterval) clearInterval(statsInterval);
    if (countdownInterval) clearInterval(countdownInterval);
    statsInterval = null;
    countdownInterval = null;
    Particles.destroy();
  }

  function updateStats() {
    const users = Store.getUsers();
    const userList = Object.values(users);
    let totalMined = 0;
    let totalRigs = 0;

    userList.forEach(u => {
      totalMined += u.totalMined || 0;
      totalRigs += (u.rigs || []).filter(r => r.active).length;
    });

    const baseOnline = 42 + Math.floor(Math.random() * 20);
    const baseMined = totalMined + 12847.34;
    const baseRigs = totalRigs + 156;
    const rate = Store.getMarketRate();

    const el = (id) => document.getElementById(id);
    if (el('stat-players')) el('stat-players').textContent = baseOnline.toLocaleString();
    if (el('stat-mined')) el('stat-mined').textContent = Utils.formatNumber(baseMined, 2);
    if (el('stat-rigs')) el('stat-rigs').textContent = baseRigs.toLocaleString();
    if (el('stat-rate')) el('stat-rate').textContent = Utils.formatNumber(rate, 2);
  }

  function animateOnScroll() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('animate-in');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.feature-card, .rig-preview__card, .server-info__card, .partner-card, .newsletter-card').forEach(el => {
      observer.observe(el);
    });
  }

  return { render, init, destroy, subscribeNewsletter };
})();
