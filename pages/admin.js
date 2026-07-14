// ============================================================
// DemocracyCraft Crypto — Admin Panel (v2)
// Role-based access, user management, content controls,
// newsletter, mining overview, countdown/banner config
// ============================================================

const AdminPage = (() => {
  let activeTab = 'overview';

  function render() {
    // Role-based access check (admin or super-admin)
    if (!Auth.hasMinRole('admin')) {
      return renderAccessDenied();
    }
    return renderPanel();
  }

  function renderAccessDenied() {
    const t = I18n.t;
    return `
      <section class="page-header">
        <h1 class="page-header__title">🛡️ ${t('admin.title')}</h1>
        <p class="page-header__subtitle">${t('admin.no_access')}</p>
      </section>
      <div class="admin-login">
        <div class="admin-login__card">
          <div class="admin-login__icon">🔐</div>
          <h2>Access Restricted</h2>
          <p style="color: var(--text-secondary); margin-top: 0.5rem;">
            ${t('admin.no_access')}<br>
            You must be logged in with an admin or super-admin account.
          </p>
          ${!Auth.isLoggedIn() ? `
            <button class="btn btn--primary" style="margin-top: 1rem;" onclick="App.showAuthModal('login')">
              ${t('nav.login')}
            </button>
          ` : `
            <p style="color: var(--text-muted); font-size: 0.85rem; margin-top: 1rem;">
              Current role: <strong>${Auth.getCurrentUser()?.role || 'user'}</strong>
            </p>
          `}
        </div>
      </div>
    `;
  }

  function renderPanel() {
    const users = Store.getUsers();
    const userList = Object.values(users);

    // Calculate global stats
    let totalDC = 0, totalDCC = 0, totalRigs = 0, totalMined = 0, totalBlocks = 0, activeRigs = 0;
    userList.forEach(u => {
      totalDC += u.walletDC || 0;
      totalDCC += u.walletDCC || 0;
      totalRigs += (u.rigs || []).length;
      totalMined += u.totalMined || 0;
      totalBlocks += u.blocksFound || 0;
      activeRigs += (u.rigs || []).filter(r => r.active).length;
    });

    const tabs = [
      { id: 'overview', icon: '📊', label: 'Overview' },
      { id: 'users', icon: '👥', label: 'Users' },
      { id: 'rigs', icon: '⛏️', label: 'Rigs' },
      { id: 'market', icon: '💹', label: 'Market' },
      { id: 'tickets', icon: '🎫', label: 'Tickets' },
      { id: 'partners', icon: '🤝', label: 'Partners' },
      { id: 'content', icon: '📢', label: 'Content' },
      { id: 'newsletter', icon: '📬', label: 'Newsletter' },
      { id: 'danger', icon: '⚠️', label: 'Danger' },
    ];

    return `
      <section class="page-header">
        <div class="page-header__row">
          <div>
            <h1 class="page-header__title">🛡️ ${I18n.t('admin.title')}</h1>
            <p class="page-header__subtitle">${I18n.t('admin.subtitle')} — <span class="nav__role-badge nav__role-badge--${Auth.getCurrentUser()?.role}">${Auth.getCurrentUser()?.role}</span></p>
          </div>
        </div>
      </section>

      <!-- Admin Tabs -->
      <div class="admin-tabs">
        ${tabs.map(tab => `
          <button class="admin-tab ${activeTab === tab.id ? 'admin-tab--active' : ''}"
                  onclick="AdminPage.setTab('${tab.id}')">
            <span>${tab.icon}</span> ${tab.label}
          </button>
        `).join('')}
      </div>

      <!-- Tab Content -->
      <div class="admin-tab-content">
        ${activeTab === 'overview' ? renderOverview(userList, totalDC, totalDCC, totalRigs, activeRigs, totalMined, totalBlocks) : ''}
        ${activeTab === 'users' ? renderUsers(userList) : ''}
        ${activeTab === 'rigs' ? renderRigCatalog() : ''}
        ${activeTab === 'market' ? renderMarket() : ''}
        ${activeTab === 'tickets' ? renderTickets() : ''}
        ${activeTab === 'partners' ? renderPartners() : ''}
        ${activeTab === 'content' ? renderContentControls() : ''}
        ${activeTab === 'newsletter' ? renderNewsletter() : ''}
        ${activeTab === 'danger' ? renderDangerZone() : ''}
      </div>
    `;
  }

  // ─── Overview Tab ────────────────────────────────────────
  function renderOverview(userList, totalDC, totalDCC, totalRigs, activeRigs, totalMined, totalBlocks) {
    return `
      <div class="admin-stats">
        <div class="admin-stat-card"><div class="admin-stat-card__value">${userList.length}</div><div class="admin-stat-card__label">Total Users</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${totalRigs}</div><div class="admin-stat-card__label">Total Rigs</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${activeRigs}</div><div class="admin-stat-card__label">Active Rigs</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${Utils.formatDC(totalDC)}</div><div class="admin-stat-card__label">DC$ in Circulation</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${Utils.formatDCC(totalDCC)}</div><div class="admin-stat-card__label">DCC in Circulation</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${Utils.formatDCC(totalMined)}</div><div class="admin-stat-card__label">Total DCC Mined</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${totalBlocks}</div><div class="admin-stat-card__label">Blocks Found</div></div>
        <div class="admin-stat-card"><div class="admin-stat-card__value">${Store.getNewsletterEmails().length}</div><div class="admin-stat-card__label">Newsletter Subs</div></div>
      </div>

      <!-- Mining Overview -->
      <div class="admin-section">
        <h2 class="dash-section__title">⛏️ Mining Overview</h2>
        <div class="admin-mining-overview">
          <div class="admin-stat-card">
            <div class="admin-stat-card__value">${Utils.formatNumber(Store.getMarketRate(), 2)}</div>
            <div class="admin-stat-card__label">Current DC$/DCC Rate</div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-card__value">${Store.getRigCatalog().length}</div>
            <div class="admin-stat-card__label">Rig Types Available</div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-card__value">${Store.getCoinMarket().length}</div>
            <div class="admin-stat-card__label">Listed Coins</div>
          </div>
          <div class="admin-stat-card">
            <div class="admin-stat-card__value">${Store.getTickets().filter(t => t.status === 'open').length}</div>
            <div class="admin-stat-card__label">Open Tickets</div>
          </div>
        </div>
      </div>

      <!-- Market Rate Control -->
      <div class="admin-section">
        <h2 class="dash-section__title">📈 Market Rate</h2>
        <div class="admin-market">
          <div class="admin-market__current">Current Rate: <strong>${Utils.formatNumber(Store.getMarketRate(), 2)} DC$/DCC</strong></div>
          <div class="admin-market__controls">
            <input type="number" id="admin-market-rate" class="modal__input" value="${Store.getMarketRate()}" min="1" max="100" step="0.5">
            <button class="btn btn--primary" onclick="AdminPage.setMarketRate()">Update Rate</button>
          </div>
        </div>
      </div>
    `;
  }

  // ─── Users Tab ───────────────────────────────────────────
  function renderUsers(userList) {
    const roles = Auth.getRoles();
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">👥 User Management</h2>
        <div class="history-table-wrap">
          <table class="history-table admin-table">
            <thead>
              <tr>
                <th>Username</th>
                <th>Minecraft</th>
                <th>Role</th>
                <th>Status</th>
                <th>DC$ Balance</th>
                <th>DCC Balance</th>
                <th>Rigs</th>
                <th>Total Mined</th>
                <th>Plan</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${userList.map(u => `
                <tr class="${u.isBanned ? 'admin-row--banned' : ''}">
                  <td>
                    <strong>${Utils.sanitizeHTML(u.username)}</strong>
                    ${u.discordUsername ? `<br><small style="color:var(--text-muted)">🎮 ${Utils.sanitizeHTML(u.discordUsername)}</small>` : ''}
                    ${u.email ? `<br><small style="color:var(--text-muted)">📧 ${Utils.sanitizeHTML(u.email)}</small>` : ''}
                  </td>
                  <td>${u.minecraftAccount?.username || 'Not connected'}</td>
                  <td>
                    <select class="modal__input modal__input--sm" onchange="AdminPage.changeRole('${u.username}', this.value)"
                            ${u.role === 'super-admin' && Auth.getCurrentUser()?.role !== 'super-admin' ? 'disabled' : ''}>
                      ${roles.map(r => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${r}</option>`).join('')}
                    </select>
                  </td>
                  <td>
                    ${u.isBanned
                      ? `<span class="badge badge--banned">🚫 Banned</span>`
                      : `<span class="badge badge--active">✓ Active</span>`}
                  </td>
                  <td>${Utils.formatDC(u.walletDC)}</td>
                  <td>${Utils.formatDCC(u.walletDCC || 0)}</td>
                  <td>${(u.rigs || []).length}</td>
                  <td>${Utils.formatDCC(u.totalMined || 0)}</td>
                  <td><span class="badge badge--${(u.subscription?.tier || 'free') === 'free' ? 'user' : 'admin'}">${u.subscription?.tier || 'free'}</span></td>
                  <td>${Utils.timeAgo(u.createdAt)}</td>
                  <td class="admin-table__actions">
                    <button class="btn btn--sm btn--ghost" onclick="AdminPage.giveBonus('${u.username}')">💰</button>
                    ${u.isBanned
                      ? `<button class="btn btn--sm btn--primary" onclick="AdminPage.unbanUser('${u.username}')">Unban</button>`
                      : `<button class="btn btn--sm btn--ghost text-red" onclick="AdminPage.banUser('${u.username}')">Ban</button>`}
                    <button class="btn btn--sm btn--ghost text-red" onclick="AdminPage.resetUser('${u.username}')">🗑️</button>
                  </td>
                </tr>
              `).join('')}
              ${userList.length === 0 ? '<tr><td colspan="11" class="empty-cell">No users registered yet</td></tr>' : ''}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // ─── Rig Catalog Tab ─────────────────────────────────────
  function renderRigCatalog() {
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">⛏️ Rig Catalog</h2>
        <div class="admin-rig-grid">
          <div class="admin-rig-card admin-create-card" style="--rig-color: #00E676">
            <div class="admin-rig-card__header"><span>Add New Miner</span><span class="rig-card__tier">New</span></div>
            <div class="admin-rig-card__fields">
              <label>Name:</label><input type="text" id="new-rig-name" class="modal__input modal__input--sm" placeholder="Gold Miner">
              <label>Emoji:</label><input type="text" id="new-rig-emoji" class="modal__input modal__input--sm" placeholder="GM" maxlength="4">
              <label>Tier:</label><input type="number" id="new-rig-tier" class="modal__input modal__input--sm" min="1" step="1" value="${Store.getRigCatalog().length + 1}">
              <label>Price (DC$):</label><input type="number" id="new-rig-price" class="modal__input modal__input--sm" min="1" step="100" placeholder="120000">
              <label>Hash Rate:</label><input type="number" id="new-rig-hash" class="modal__input modal__input--sm" min="1" step="1" placeholder="7500">
              <label>Power Cost:</label><input type="number" id="new-rig-power" class="modal__input modal__input--sm" min="0" step="1" placeholder="300">
              <label>Color:</label><input type="color" id="new-rig-color" class="modal__input modal__input--sm" value="#00E676">
              <label>Description:</label><input type="text" id="new-rig-description" class="modal__input modal__input--sm" placeholder="A powerful new mining machine.">
            </div>
            <button class="btn btn--sm btn--primary" onclick="AdminPage.addRig()">Add Miner</button>
          </div>
          ${Store.getRigCatalog().map(rig => `
            <div class="admin-rig-card" style="--rig-color: ${rig.color}">
              <div class="admin-rig-card__header"><span>${rig.emoji} ${Utils.sanitizeHTML(rig.name)}</span><span class="rig-card__tier">Tier ${rig.tier}</span></div>
              <div class="admin-rig-card__fields">
                <label>Price (DC$):</label><input type="number" id="rig-price-${rig.id}" class="modal__input modal__input--sm" value="${rig.price}">
                <label>Hash Rate:</label><input type="number" id="rig-hash-${rig.id}" class="modal__input modal__input--sm" value="${rig.hashRate}">
                <label>Power Cost (DC$/hr):</label><input type="number" id="rig-power-${rig.id}" class="modal__input modal__input--sm" value="${rig.powerCost}">
              </div>
              <div class="admin-card-actions">
                <button class="btn btn--sm btn--primary" onclick="AdminPage.updateRig('${rig.id}')">Save Changes</button>
                <button class="btn btn--sm btn--ghost text-red" onclick="AdminPage.removeRig('${rig.id}')">Remove</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ─── Market Tab ──────────────────────────────────────────
  function renderMarket() {
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">💹 Crypto Market</h2>
        <div class="admin-rig-grid">
          <div class="admin-rig-card admin-create-card" style="--rig-color: #4FC3F7">
            <div class="admin-rig-card__header"><span>Add New Crypto Coin</span><span class="rig-card__tier">100k-500k</span></div>
            <div class="admin-rig-card__fields">
              <label>Symbol:</label><input type="text" id="new-coin-symbol" class="modal__input modal__input--sm" placeholder="ABC" maxlength="8">
              <label>Name:</label><input type="text" id="new-coin-name" class="modal__input modal__input--sm" placeholder="Alpha Block Coin">
              <label>Price (DC$):</label><input type="number" id="new-coin-price" class="modal__input modal__input--sm" min="100000" max="500000" step="1000" placeholder="250000">
              <label>24h Change (%):</label><input type="number" id="new-coin-change" class="modal__input modal__input--sm" step="0.1" value="0">
              <label>Supply:</label><input type="number" id="new-coin-supply" class="modal__input modal__input--sm" min="1" step="1000" placeholder="10000000">
              <label>Color:</label><input type="color" id="new-coin-color" class="modal__input modal__input--sm" value="#4FC3F7">
            </div>
            <button class="btn btn--sm btn--primary" onclick="AdminPage.addCoin()">Add Coin</button>
          </div>
          ${Store.getCoinMarket().map(coin => `
            <div class="admin-rig-card" style="--rig-color: ${coin.color}">
              <div class="admin-rig-card__header"><span>${coin.symbol} ${Utils.sanitizeHTML(coin.name)}</span><span class="rig-card__tier">${Utils.formatDC(coin.price)}</span></div>
              <div class="admin-rig-card__fields">
                <label>Name:</label><input type="text" id="coin-name-${coin.id}" class="modal__input modal__input--sm" value="${Utils.sanitizeHTML(coin.name)}">
                <label>Price (DC$):</label><input type="number" id="coin-price-${coin.id}" class="modal__input modal__input--sm" min="100000" max="500000" step="1000" value="${coin.price}">
                <label>24h Change (%):</label><input type="number" id="coin-change-${coin.id}" class="modal__input modal__input--sm" step="0.1" value="${coin.change24h}">
                <label>Supply:</label><input type="number" id="coin-supply-${coin.id}" class="modal__input modal__input--sm" min="1" step="1000" value="${coin.supply}">
                <label>Color:</label><input type="color" id="coin-color-${coin.id}" class="modal__input modal__input--sm" value="${coin.color}">
              </div>
              <div class="admin-card-actions">
                <button class="btn btn--sm btn--primary" onclick="AdminPage.updateCoin('${coin.id}')">Save Changes</button>
                <button class="btn btn--sm btn--ghost text-red" onclick="AdminPage.removeCoin('${coin.id}')">Remove</button>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ─── Tickets Tab ─────────────────────────────────────────
  function renderTickets() {
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">🎫 Support Tickets</h2>
        <div class="support-admin-list">
          ${Store.getTickets().length === 0 ? `<div class="market-empty">No support tickets submitted yet.</div>` :
            Store.getTickets().map(ticket => `
              <article class="ticket-card ticket-card--${ticket.status}">
                <div class="ticket-card__top">
                  <div>
                    <span class="ticket-card__meta">${Utils.sanitizeHTML(ticket.category)} • ${ticket.priority} • ${Utils.sanitizeHTML(ticket.username)}${ticket.minecraftUsername ? ` / ${Utils.sanitizeHTML(ticket.minecraftUsername)}` : ''}</span>
                    <h3>${Utils.sanitizeHTML(ticket.subject)}</h3>
                  </div>
                  <span class="ticket-status ticket-status--${ticket.status}">${ticket.status}</span>
                </div>
                <p>${Utils.sanitizeHTML(ticket.message)}</p>
                <div class="ticket-card__foot">
                  <span>Opened ${Utils.timeAgo(ticket.createdAt)}</span>
                  <span>Updated ${Utils.timeAgo(ticket.updatedAt)}</span>
                </div>
                ${(ticket.replies || []).length > 0 ? `
                  <div class="ticket-replies">
                    ${(ticket.replies || []).map(reply => `
                      <div class="ticket-reply ticket-reply--${reply.role}">
                        <strong>${Utils.sanitizeHTML(reply.author)}</strong>
                        <span>${Utils.timeAgo(reply.createdAt)}</span>
                        <p>${Utils.sanitizeHTML(reply.message)}</p>
                      </div>
                    `).join('')}
                  </div>
                ` : ''}
                <div class="admin-ticket-controls">
                  <select id="ticket-status-${ticket.id}" class="modal__input modal__input--sm">
                    <option value="open" ${ticket.status === 'open' ? 'selected' : ''}>Open</option>
                    <option value="pending" ${ticket.status === 'pending' ? 'selected' : ''}>Pending</option>
                    <option value="resolved" ${ticket.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                    <option value="closed" ${ticket.status === 'closed' ? 'selected' : ''}>Closed</option>
                  </select>
                  <input type="text" id="ticket-reply-${ticket.id}" class="modal__input modal__input--sm" placeholder="Reply to client">
                  <button class="btn btn--sm btn--primary" onclick="AdminPage.replyTicket('${ticket.id}')">Reply / Update</button>
                </div>
              </article>
            `).join('')}
        </div>
      </div>
    `;
  }

  // ─── Partners Tab ────────────────────────────────────────
  function renderPartners() {
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">🤝 Partners</h2>
        <div class="admin-rig-grid">
          <div class="admin-rig-card admin-create-card" style="--rig-color: #BB86FC">
            <div class="admin-rig-card__header"><span>Add Partner</span><span class="rig-card__tier">Links</span></div>
            <div class="admin-rig-card__fields">
              <label>Name:</label><input type="text" id="new-partner-name" class="modal__input modal__input--sm" placeholder="Partner name">
              <label>Tag:</label><input type="text" id="new-partner-tag" class="modal__input modal__input--sm" placeholder="Community">
              <label>Discord:</label><input type="url" id="new-partner-discord" class="modal__input modal__input--sm" placeholder="https://discord.gg/...">
              <label>Website:</label><input type="url" id="new-partner-website" class="modal__input modal__input--sm" placeholder="https://example.com">
              <label>Color:</label><input type="color" id="new-partner-color" class="modal__input modal__input--sm" value="#BB86FC">
              <label>Description:</label><input type="text" id="new-partner-description" class="modal__input modal__input--sm" placeholder="Short partner description.">
            </div>
            <button class="btn btn--sm btn--primary" onclick="AdminPage.addPartner()">Add Partner</button>
          </div>
          ${Store.getPartners().map(partner => `
            <div class="admin-rig-card" style="--rig-color: ${partner.color || '#00E676'}">
              <div class="admin-rig-card__header"><span>${Utils.sanitizeHTML(partner.name)}</span><span class="rig-card__tier">${Utils.sanitizeHTML(partner.tag || 'Partner')}</span></div>
              <div class="admin-rig-card__fields">
                <label>Name:</label><input type="text" id="partner-name-${partner.id}" class="modal__input modal__input--sm" value="${Utils.sanitizeHTML(partner.name)}">
                <label>Tag:</label><input type="text" id="partner-tag-${partner.id}" class="modal__input modal__input--sm" value="${Utils.sanitizeHTML(partner.tag || '')}">
                <label>Discord:</label><input type="url" id="partner-discord-${partner.id}" class="modal__input modal__input--sm" value="${partner.discordUrl || ''}">
                <label>Website:</label><input type="url" id="partner-website-${partner.id}" class="modal__input modal__input--sm" value="${partner.websiteUrl || ''}">
                <label>Color:</label><input type="color" id="partner-color-${partner.id}" class="modal__input modal__input--sm" value="${partner.color || '#00E676'}">
                <label>Description:</label><input type="text" id="partner-description-${partner.id}" class="modal__input modal__input--sm" value="${Utils.sanitizeHTML(partner.description || '')}">
              </div>
              <button class="btn btn--sm btn--primary" onclick="AdminPage.updatePartner('${partner.id}')">Save Changes</button>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  // ─── Content Controls Tab ────────────────────────────────
  function renderContentControls() {
    const config = Store.getSiteConfig();
    const banner = config.announcementBanner || {};
    const countdown = config.countdownEvent || {};

    return `
      <div class="admin-section">
        <h2 class="dash-section__title">📢 Announcement Banner</h2>
        <div class="admin-content-form">
          <div class="admin-content-row">
            <label>Enabled:</label>
            <input type="checkbox" id="banner-enabled" ${banner.enabled ? 'checked' : ''}>
          </div>
          <div class="admin-content-row">
            <label>Banner Text:</label>
            <input type="text" id="banner-text" class="modal__input" value="${Utils.sanitizeHTML(banner.text || '')}" placeholder="e.g. Mining event starts this weekend!">
          </div>
          <div class="admin-content-row">
            <label>Type:</label>
            <select id="banner-type" class="modal__input modal__input--sm">
              <option value="info" ${banner.type === 'info' ? 'selected' : ''}>ℹ️ Info</option>
              <option value="warning" ${banner.type === 'warning' ? 'selected' : ''}>⚠️ Warning</option>
              <option value="success" ${banner.type === 'success' ? 'selected' : ''}>✅ Success</option>
            </select>
          </div>
          <div class="admin-content-row">
            <label>Link (optional):</label>
            <input type="url" id="banner-link" class="modal__input" value="${banner.link || ''}" placeholder="https://...">
          </div>
          <button class="btn btn--primary" onclick="AdminPage.saveBanner()">Save Banner</button>
        </div>
      </div>

      <div class="admin-section">
        <h2 class="dash-section__title">⏰ Countdown Event</h2>
        <div class="admin-content-form">
          <div class="admin-content-row">
            <label>Enabled:</label>
            <input type="checkbox" id="countdown-enabled" ${countdown.enabled ? 'checked' : ''}>
          </div>
          <div class="admin-content-row">
            <label>Event Title:</label>
            <input type="text" id="countdown-title" class="modal__input" value="${Utils.sanitizeHTML(countdown.title || '')}" placeholder="Double Mining Weekend!">
          </div>
          <div class="admin-content-row">
            <label>Target Date:</label>
            <input type="datetime-local" id="countdown-date" class="modal__input" value="${countdown.targetDate ? new Date(countdown.targetDate).toISOString().slice(0, 16) : ''}">
          </div>
          <div class="admin-content-row">
            <label>Description (optional):</label>
            <input type="text" id="countdown-description" class="modal__input" value="${Utils.sanitizeHTML(countdown.description || '')}" placeholder="All hash rates doubled for 48 hours!">
          </div>
          <button class="btn btn--primary" onclick="AdminPage.saveCountdown()">Save Countdown</button>
        </div>
      </div>
    `;
  }

  // ─── Newsletter Tab ──────────────────────────────────────
  function renderNewsletter() {
    const emails = Store.getNewsletterEmails();
    return `
      <div class="admin-section">
        <h2 class="dash-section__title">📬 Newsletter Subscribers (${emails.length})</h2>
        ${emails.length === 0 ? '<div class="market-empty">No subscribers yet.</div>' : `
          <div class="history-table-wrap">
            <table class="history-table">
              <thead>
                <tr><th>Email</th><th>Subscribed</th><th>Actions</th></tr>
              </thead>
              <tbody>
                ${emails.map(e => `
                  <tr>
                    <td>${Utils.sanitizeHTML(e.email)}</td>
                    <td>${Utils.formatDate(e.subscribedAt)}</td>
                    <td><button class="btn btn--sm btn--ghost text-red" onclick="AdminPage.removeSubscriber('${Utils.sanitizeHTML(e.email)}')">Remove</button></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <button class="btn btn--ghost" style="margin-top:1rem;" onclick="AdminPage.exportNewsletterCSV()">📥 Export CSV</button>
        `}
      </div>
    `;
  }

  // ─── Danger Zone Tab ─────────────────────────────────────
  function renderDangerZone() {
    return `
      <div class="admin-section admin-section--danger">
        <h2 class="dash-section__title">⚠️ Danger Zone</h2>
        <div class="admin-danger">
          <button class="btn btn--danger" onclick="AdminPage.resetAll()">🗑️ Reset All Data</button>
          <p>This will delete all users, transactions, and reset rig prices to defaults.</p>
        </div>
      </div>
    `;
  }

  // ─── Actions ─────────────────────────────────────────────
  function setTab(tab) {
    activeTab = tab;
    App.refreshPage();
  }

  function setMarketRate() {
    const rate = parseFloat(document.getElementById('admin-market-rate').value);
    if (!rate || rate <= 0) { Utils.showToast('Enter a valid rate.', 'error'); return; }
    Store.updateMarketRate(rate);
    Utils.showToast(`Market rate updated to ${rate} DC$/DCC`, 'success');
  }

  function changeRole(username, newRole) {
    Auth.setUserRole(username, newRole);
    Utils.showToast(`${username} role changed to ${newRole}`, 'success');
    App.refreshPage();
  }

  function banUser(username) {
    const overlay = Utils.createElement('div', 'modal-overlay modal-overlay--active');
    overlay.innerHTML = `
      <div class="modal confirm-modal">
        <h3 class="modal__title">Ban ${Utils.sanitizeHTML(username)}?</h3>
        <p class="modal__text">This user will be unable to log in.</p>
        <div class="modal__input-group">
          <label>Ban reason (optional)</label>
          <input type="text" id="ban-reason" class="modal__input" placeholder="Reason for ban">
        </div>
        <div class="modal__actions">
          <button class="btn btn--ghost" id="ban-cancel">Cancel</button>
          <button class="btn btn--danger" id="ban-confirm">Ban User</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    overlay.querySelector('#ban-confirm').addEventListener('click', () => {
      const reason = document.getElementById('ban-reason').value.trim();
      Auth.banUser(username, reason);
      Utils.showToast(`${username} has been banned.`, 'warning');
      close();
      App.refreshPage();
    });
    overlay.querySelector('#ban-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  }

  function unbanUser(username) {
    Auth.unbanUser(username);
    Utils.showToast(`${username} has been unbanned.`, 'success');
    App.refreshPage();
  }

  function giveBonus(username) {
    const overlay = Utils.createElement('div', 'modal-overlay modal-overlay--active');
    overlay.innerHTML = `
      <div class="modal confirm-modal">
        <h3 class="modal__title">Give Bonus to ${Utils.sanitizeHTML(username)}?</h3>
        <p class="modal__text">Type the amount of DC$ bonus to add.</p>
        <div class="modal__input-group">
          <label>Bonus amount</label>
          <input type="number" id="admin-bonus-amount" class="modal__input" min="1" step="1" placeholder="5000" autofocus>
        </div>
        <div class="modal__actions">
          <button class="btn btn--ghost" id="bonus-cancel">Cancel</button>
          <button class="btn btn--primary" id="bonus-confirm">Give Bonus</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    const close = () => overlay.remove();
    const submit = () => {
      const amount = parseFloat(document.getElementById('admin-bonus-amount').value);
      if (!amount || amount <= 0) { Utils.showToast('Enter a valid bonus amount.', 'error'); return; }
      const user = Store.getUser(username);
      if (user) {
        Store.updateUser(username, { walletDC: user.walletDC + amount });
        Store.addTransaction(username, { type: 'bonus', amount, currency: 'DC$', description: '💰 Bonus given by admin' });
        Utils.showToast(`${Utils.formatDC(amount)} sent to ${username}`, 'success');
        close();
        App.refreshPage();
      }
    };

    overlay.querySelector('#bonus-confirm').addEventListener('click', submit);
    overlay.querySelector('#bonus-cancel').addEventListener('click', close);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
    overlay.querySelector('#admin-bonus-amount').addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });
  }

  function resetUser(username) {
    Utils.showConfirm(`Reset ${username}?`, 'This will reset their balance to 1,000 DC$, remove all rigs, and clear transactions.', () => {
      Store.unlinkMinecraftAccount(username);
      Store.updateUser(username, { walletDC: 1000, walletDCC: 0, coinHoldings: {}, minecraftAccount: null, rigs: [], transactions: [], totalMined: 0, blocksFound: 0 });
      Utils.showToast(`${username} has been reset.`, 'success');
      App.refreshPage();
    });
  }

  // Rig management
  function updateRig(rigId) {
    const price = parseFloat(document.getElementById(`rig-price-${rigId}`).value);
    const hashRate = parseFloat(document.getElementById(`rig-hash-${rigId}`).value);
    const powerCost = parseFloat(document.getElementById(`rig-power-${rigId}`).value);
    if (!price || !hashRate || powerCost === undefined) { Utils.showToast('Fill in all fields.', 'error'); return; }
    const catalog = Store.getRigCatalog();
    Store.updateRigCatalog(catalog.map(r => r.id === rigId ? { ...r, price, hashRate, powerCost } : r));
    Utils.showToast('Rig updated!', 'success');
  }

  function addRig() {
    const name = document.getElementById('new-rig-name').value.trim();
    const emoji = document.getElementById('new-rig-emoji').value.trim() || 'M';
    const tier = parseInt(document.getElementById('new-rig-tier').value, 10);
    const price = parseFloat(document.getElementById('new-rig-price').value);
    const hashRate = parseFloat(document.getElementById('new-rig-hash').value);
    const powerCost = parseFloat(document.getElementById('new-rig-power').value);
    const color = document.getElementById('new-rig-color').value;
    const description = document.getElementById('new-rig-description').value.trim() || 'A custom mining rig added by the admin.';

    if (!name || !tier || !price || !hashRate || !Number.isFinite(powerCost) || !color) { Utils.showToast('Fill in all new miner fields.', 'error'); return; }
    if (tier < 1 || price <= 0 || hashRate <= 0 || powerCost < 0) { Utils.showToast('Miner values must be positive.', 'error'); return; }

    const catalog = Store.getRigCatalog();
    const rig = { id: toSlug(name) + '-' + Store.generateId().slice(-4), name, emoji, tier, price, hashRate, powerCost, description, color };
    Store.updateRigCatalog([...catalog, rig].sort((a, b) => a.tier - b.tier));
    Utils.showToast(`${name} added to the miner catalog!`, 'success');
    App.refreshPage();
  }

  function removeRig(rigId) {
    const rig = Store.getRigById(rigId);
    if (!rig) return;
    Utils.showConfirm(`Remove ${rig.name}?`, 'This will remove this miner from the shop.', () => {
      Store.updateRigCatalog(Store.getRigCatalog().filter(item => item.id !== rigId));
      const users = Store.getUsers();
      Object.values(users).forEach(user => {
        const updatedRigs = (user.rigs || []).filter(ur => ur.rigId !== rigId);
        if (updatedRigs.length !== (user.rigs || []).length) Store.updateUser(user.username, { rigs: updatedRigs });
      });
      Utils.showToast(`${rig.name} removed.`, 'warning');
      App.refreshPage();
    });
  }

  // Coin management
  function updateCoin(coinId) {
    const name = document.getElementById(`coin-name-${coinId}`).value.trim();
    const price = parseFloat(document.getElementById(`coin-price-${coinId}`).value);
    const change24h = parseFloat(document.getElementById(`coin-change-${coinId}`).value);
    const supply = parseFloat(document.getElementById(`coin-supply-${coinId}`).value);
    const color = document.getElementById(`coin-color-${coinId}`).value;
    if (!name || !price || !Number.isFinite(change24h) || !supply || !color) { Utils.showToast('Fill in all market fields.', 'error'); return; }
    if (price < 100000 || price > 500000) { Utils.showToast('Coin price must stay between 100,000 and 500,000 DC$.', 'error'); return; }
    const market = Store.getCoinMarket();
    Store.updateCoinMarket(market.map(coin => {
      if (coin.id === coinId) {
        const priceHistory = [...(coin.priceHistory || Store.createCoinPriceHistory(coin.price, coin.change24h)), price].slice(-24);
        return { ...coin, name, price, change24h, supply, color, priceHistory };
      }
      return coin;
    }));
    Utils.showToast('Coin market listing updated!', 'success');
    App.refreshPage();
  }

  function removeCoin(coinId) {
    const coin = Store.getCoinById(coinId);
    if (!coin) return;
    Utils.showConfirm(`Remove ${coin.symbol}?`, 'This will remove this coin from the market.', () => {
      Store.updateCoinMarket(Store.getCoinMarket().filter(item => item.id !== coinId));
      const users = Store.getUsers();
      Object.values(users).forEach(user => {
        const holdings = { ...(user.coinHoldings || {}) };
        if (holdings[coinId] !== undefined) { delete holdings[coinId]; Store.updateUser(user.username, { coinHoldings: holdings }); }
      });
      Utils.showToast(`${coin.symbol} removed from market.`, 'warning');
      App.refreshPage();
    });
  }

  function addCoin() {
    const symbol = document.getElementById('new-coin-symbol').value.trim().toUpperCase();
    const name = document.getElementById('new-coin-name').value.trim();
    const price = parseFloat(document.getElementById('new-coin-price').value);
    const change24h = parseFloat(document.getElementById('new-coin-change').value);
    const supply = parseFloat(document.getElementById('new-coin-supply').value);
    const color = document.getElementById('new-coin-color').value;
    if (!symbol || !name || !price || !Number.isFinite(change24h) || !supply || !color) { Utils.showToast('Fill in all new coin fields.', 'error'); return; }
    if (!/^[A-Z0-9]{2,8}$/.test(symbol)) { Utils.showToast('Coin symbol must be 2-8 letters or numbers.', 'error'); return; }
    if (price < 100000 || price > 500000) { Utils.showToast('Coin price must stay between 100,000 and 500,000 DC$.', 'error'); return; }
    if (supply <= 0) { Utils.showToast('Coin supply must be positive.', 'error'); return; }
    const market = Store.getCoinMarket();
    if (market.some(coin => coin.symbol.toUpperCase() === symbol)) { Utils.showToast('That coin symbol already exists.', 'error'); return; }
    const coin = { id: symbol.toLowerCase() + '-' + Store.generateId().slice(-4), symbol, name, price, change24h, supply, color, priceHistory: Store.createCoinPriceHistory(price, change24h) };
    Store.updateCoinMarket([...market, coin]);
    Utils.showToast(`${symbol} added to the crypto market!`, 'success');
    App.refreshPage();
  }

  // Partner management
  function addPartner() {
    const name = document.getElementById('new-partner-name').value.trim();
    const tag = document.getElementById('new-partner-tag').value.trim() || 'Partner';
    const discordUrl = document.getElementById('new-partner-discord').value.trim() || '#';
    const websiteUrl = document.getElementById('new-partner-website').value.trim() || '#';
    const color = document.getElementById('new-partner-color').value;
    const description = document.getElementById('new-partner-description').value.trim() || 'Partner community link.';
    if (!name) { Utils.showToast('Partner name is required.', 'error'); return; }
    const partners = Store.getPartners();
    const partner = { id: toSlug(name) + '-' + Store.generateId().slice(-4), name, tag, description, discordUrl, websiteUrl, color };
    Store.updatePartners([...partners, partner]);
    Utils.showToast(`${name} added as a partner!`, 'success');
    App.refreshPage();
  }

  function updatePartner(partnerId) {
    const name = document.getElementById(`partner-name-${partnerId}`).value.trim();
    const tag = document.getElementById(`partner-tag-${partnerId}`).value.trim() || 'Partner';
    const discordUrl = document.getElementById(`partner-discord-${partnerId}`).value.trim() || '#';
    const websiteUrl = document.getElementById(`partner-website-${partnerId}`).value.trim() || '#';
    const color = document.getElementById(`partner-color-${partnerId}`).value;
    const description = document.getElementById(`partner-description-${partnerId}`).value.trim() || 'Partner community link.';
    if (!name) { Utils.showToast('Partner name is required.', 'error'); return; }
    Store.updatePartners(Store.getPartners().map(p => p.id === partnerId ? { ...p, name, tag, description, discordUrl, websiteUrl, color } : p));
    Utils.showToast('Partner updated!', 'success');
    App.refreshPage();
  }

  // Ticket management
  function replyTicket(ticketId) {
    const status = document.getElementById(`ticket-status-${ticketId}`).value;
    const message = document.getElementById(`ticket-reply-${ticketId}`).value.trim();
    if (message) {
      Store.addTicketReply(ticketId, { author: 'Admin', role: 'admin', message, status });
      Utils.showToast('Ticket reply sent.', 'success');
    } else {
      Store.updateTicket(ticketId, { status });
      Utils.showToast('Ticket status updated.', 'success');
    }
    App.refreshPage();
  }

  // Content controls
  function saveBanner() {
    const config = Store.getSiteConfig();
    config.announcementBanner = {
      enabled: document.getElementById('banner-enabled').checked,
      text: document.getElementById('banner-text').value.trim(),
      type: document.getElementById('banner-type').value,
      link: document.getElementById('banner-link').value.trim(),
    };
    Store.updateSiteConfig(config);
    Utils.showToast('Announcement banner saved!', 'success');
  }

  function saveCountdown() {
    const config = Store.getSiteConfig();
    const dateValue = document.getElementById('countdown-date').value;
    config.countdownEvent = {
      enabled: document.getElementById('countdown-enabled').checked,
      title: document.getElementById('countdown-title').value.trim(),
      targetDate: dateValue ? new Date(dateValue).getTime() : null,
      description: document.getElementById('countdown-description').value.trim(),
    };
    Store.updateSiteConfig(config);
    Utils.showToast('Countdown event saved!', 'success');
  }

  // Newsletter
  function removeSubscriber(email) {
    Store.removeNewsletterEmail(email);
    Utils.showToast('Subscriber removed.', 'success');
    App.refreshPage();
  }

  function exportNewsletterCSV() {
    const emails = Store.getNewsletterEmails();
    const csv = 'Email,Subscribed Date\n' + emails.map(e => `${e.email},${Utils.formatDate(e.subscribedAt)}`).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `newsletter_subscribers_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast('Newsletter list exported!', 'success');
  }

  // Danger zone
  function resetAll() {
    Utils.showConfirm('⚠️ Reset ALL Data?', 'This will permanently delete all users, transactions, and settings!', () => {
      Store.resetAllData();
      Auth.logout();
      App.refreshPage();
      App.updateNav();
      Utils.showToast('All data has been reset.', 'warning');
    });
  }

  function toSlug(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'item';
  }

  function init() {}
  function destroy() { activeTab = 'overview'; }

  return {
    render, init, destroy, setTab, setMarketRate, changeRole, banUser, unbanUser,
    giveBonus, resetUser, updateRig, addRig, removeRig, updateCoin, addCoin, removeCoin,
    addPartner, updatePartner, replyTicket, saveBanner, saveCountdown,
    removeSubscriber, exportNewsletterCSV, resetAll,
  };
})();
