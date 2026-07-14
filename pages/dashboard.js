// ============================================================
// DemocracyCraft Crypto — User Dashboard
// ============================================================

const DashboardPage = (() => {
  let updateInterval = null;
  let earningsHistory = [];

  function render() {
    const user = Auth.getCurrentUser();
    if (!user) {
      return `
        <section class="auth-required">
          <div class="auth-required__icon">🔒</div>
          <h2>Login Required</h2>
          <p>You need to be logged in to view your dashboard.</p>
          <button class="btn btn--primary btn--lg" onclick="App.showAuthModal('login')">Log In</button>
          <p class="auth-required__sub">Don't have an account? <a href="#" onclick="App.showAuthModal('signup'); return false;">Sign up free</a></p>
        </section>
      `;
    }

    const stats = Mining.getUserStats();

    return `
      <section class="page-header">
        <h1 class="page-header__title">📊 Mining Dashboard</h1>
        <p class="page-header__subtitle">Welcome back, <strong>${user.username}</strong>! Your rigs are hard at work.</p>
      </section>

      <div class="account-link-card">
        <div>
          <span class="account-link-card__label">Minecraft Account</span>
          <strong>${user.minecraftAccount?.username || 'Not connected'}</strong>
        </div>
        <button class="btn btn--ghost btn--sm" onclick="App.showAuthModal('login')">
          ${user.minecraftAccount?.username ? 'Update Link' : 'Connect Account'}
        </button>
      </div>

      <div class="dashboard-grid">
        <!-- Wallet Cards -->
        <div class="dash-card dash-card--wallet-dc">
          <div class="dash-card__header">
            <span class="dash-card__icon">💵</span>
            <span class="dash-card__label">DC$ Balance</span>
          </div>
          <div class="dash-card__value" id="dash-dc">${Utils.formatDC(stats.walletDC)}</div>
          <div class="dash-card__sub">DemocracyCraft Dollars</div>
        </div>

        <div class="dash-card dash-card--wallet-dcc">
          <div class="dash-card__header">
            <span class="dash-card__icon">🪙</span>
            <span class="dash-card__label">DCC Balance</span>
          </div>
          <div class="dash-card__value" id="dash-dcc">${Utils.formatDCC(stats.walletDCC)}</div>
          <div class="dash-card__sub">≈ ${Utils.formatDC(stats.walletDCC * stats.marketRate)}</div>
        </div>

        <div class="dash-card dash-card--hashrate">
          <div class="dash-card__header">
            <span class="dash-card__icon">⚡</span>
            <span class="dash-card__label">Hash Rate</span>
          </div>
          <div class="dash-card__value" id="dash-hashrate">${Utils.formatHashRate(stats.totalHashRate)}</div>
          <div class="dash-card__sub">${stats.activeRigCount} of ${stats.rigCount} rigs active</div>
        </div>

        <div class="dash-card dash-card--mined">
          <div class="dash-card__header">
            <span class="dash-card__icon">⛏️</span>
            <span class="dash-card__label">Total Mined</span>
          </div>
          <div class="dash-card__value" id="dash-total-mined">${Utils.formatDCC(stats.totalMined)}</div>
          <div class="dash-card__sub">${stats.blocksFound} blocks discovered</div>
        </div>
      </div>

      <!-- Mining Status -->
      <div class="dash-section">
        <div class="mining-status" id="mining-status">
          <div class="mining-status__indicator ${stats.activeRigCount > 0 ? 'mining-status__indicator--active' : ''}">
            <div class="mining-status__dot"></div>
            <span>${stats.activeRigCount > 0 ? 'Mining Active' : 'No Active Rigs'}</span>
          </div>
          <div class="mining-status__details">
            <div class="mining-status__stat">
              <span class="mining-status__stat-label">DCC/sec</span>
              <span class="mining-status__stat-value" id="dash-dcc-sec">${Utils.formatNumber(stats.grossEarningsDCC, 4)}</span>
            </div>
            <div class="mining-status__stat">
              <span class="mining-status__stat-label">Power Cost</span>
              <span class="mining-status__stat-value" id="dash-power">${Utils.formatDC(stats.totalPowerCost)}/hr</span>
            </div>
            <div class="mining-status__stat">
              <span class="mining-status__stat-label">Market Rate</span>
              <span class="mining-status__stat-value" id="dash-rate">${Utils.formatNumber(stats.marketRate, 2)} DC$/DCC</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Mining Activity Feed -->
      <div class="dash-section" id="mining-feed-section">
        <h2 class="dash-section__title">⛏️ Live Mining Feed</h2>
        <div class="mining-feed" id="mining-feed">
          <div class="mining-feed__item mining-feed__item--info">
            Watching for mining activity...
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div class="dash-section">
        <h2 class="dash-section__title">⚡ Quick Actions</h2>
        <div class="quick-actions">
          <button class="btn btn--primary" onclick="App.navigate('shop')">
            🛒 Buy More Rigs
          </button>
          <button class="btn btn--accent" onclick="DashboardPage.showExchangeModal()">
            💱 Exchange DCC → DC$
          </button>
          <button class="btn btn--ghost" onclick="App.navigate('history')">
            📜 Transaction History
          </button>
        </div>
      </div>

      <!-- Active Rigs -->
      <div class="dash-section">
        <h2 class="dash-section__title">🖥️ Your Mining Rigs</h2>
        ${renderRigListV2(user)}
      </div>
    `;
  }

  function renderRigListV2(user) {
    if (!user.rigs || user.rigs.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state__icon">PC</div>
          <h3>No Mining Rigs Yet</h3>
          <p>Head to the shop to purchase your first mining rig!</p>
          <button class="btn btn--primary" onclick="App.navigate('shop')">Browse Shop</button>
        </div>
      `;
    }

    const rigGroups = {};
    user.rigs.forEach(userRig => {
      const normalizedRig = Mining.normalizeUserRig(userRig);
      const rigData = Store.getRigById(normalizedRig.rigId);
      if (!rigData) return;
      if (!rigGroups[normalizedRig.rigId]) {
        rigGroups[normalizedRig.rigId] = { rigData, userRigs: [] };
      }
      rigGroups[normalizedRig.rigId].userRigs.push(normalizedRig);
    });

    return `
      <div class="rig-list">
        ${Object.values(rigGroups).map(group => `
          <div class="rig-list__group" style="--rig-color: ${group.rigData.color}">
            <div class="rig-list__group-header">
              <div class="rig-list__group-info">
                <span class="rig-list__emoji">${group.rigData.emoji}</span>
                <div>
                  <h3 class="rig-list__name">${group.rigData.name}</h3>
                  <span class="rig-list__count">${group.userRigs.length}x owned</span>
                </div>
              </div>
              <div class="rig-list__group-stats">
                <span>${Utils.formatHashRate(group.rigData.hashRate * group.userRigs.filter(r => r.active && r.remainingLifeSeconds > 0).length)}</span>
              </div>
            </div>
            <div class="rig-list__items">
              ${group.userRigs.map(ur => `
                <div class="rig-list__item ${ur.active && ur.remainingLifeSeconds > 0 ? 'rig-list__item--active' : 'rig-list__item--inactive'}">
                  <div class="rig-list__item-info">
                    <span class="rig-list__item-status">${ur.remainingLifeSeconds <= 0 ? 'X' : (ur.active ? 'ON' : 'OFF')}</span>
                    <span>Purchased ${Utils.timeAgo(ur.purchasedAt)}</span>
                    <span class="rig-life">
                      <span class="rig-life__bar"><span style="width:${getLifePercent(ur)}%"></span></span>
                      <span>${ur.remainingLifeSeconds <= 0 ? 'Worn out' : Mining.formatLife(ur.remainingLifeSeconds)}</span>
                    </span>
                  </div>
                  <div class="rig-list__controls">
                    <select class="modal__input modal__input--sm" onchange="DashboardPage.setRigTarget('${ur.id}', this.value)">
                      ${renderCoinOptions(ur.targetCoinId || 'dcc')}
                    </select>
                    <button class="btn btn--sm ${ur.active ? 'btn--ghost' : 'btn--primary'}"
                            onclick="DashboardPage.toggleRig('${ur.id}')"
                            ${ur.remainingLifeSeconds <= 0 ? 'disabled' : ''}>
                      ${ur.remainingLifeSeconds <= 0 ? 'Expired' : (ur.active ? 'Pause' : 'Activate')}
                    </button>
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderRigList(user) {
    if (!user.rigs || user.rigs.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state__icon">🖥️</div>
          <h3>No Mining Rigs Yet</h3>
          <p>Head to the shop to purchase your first mining rig!</p>
          <button class="btn btn--primary" onclick="App.navigate('shop')">Browse Shop</button>
        </div>
      `;
    }

    // Group rigs by type
    const rigGroups = {};
    user.rigs.forEach(userRig => {
      userRig = Mining.normalizeUserRig(userRig);
      const rigData = Store.getRigById(userRig.rigId);
      if (!rigData) return;
      if (!rigGroups[userRig.rigId]) {
        rigGroups[userRig.rigId] = { rigData, userRigs: [] };
      }
      rigGroups[userRig.rigId].userRigs.push(userRig);
    });

    return `
      <div class="rig-list">
        ${Object.values(rigGroups).map(group => `
          <div class="rig-list__group" style="--rig-color: ${group.rigData.color}">
            <div class="rig-list__group-header">
              <div class="rig-list__group-info">
                <span class="rig-list__emoji">${group.rigData.emoji}</span>
                <div>
                  <h3 class="rig-list__name">${group.rigData.name}</h3>
                  <span class="rig-list__count">${group.userRigs.length}x owned</span>
                </div>
              </div>
              <div class="rig-list__group-stats">
                <span>${Utils.formatHashRate(group.rigData.hashRate * group.userRigs.filter(r => r.active).length)}</span>
              </div>
            </div>
            <div class="rig-list__items">
              ${group.userRigs.map(ur => `
                <div class="rig-list__item ${ur.active ? 'rig-list__item--active' : 'rig-list__item--inactive'}">
                  <div class="rig-list__item-info">
                    <span class="rig-list__item-status">${ur.active ? '🟢' : '🔴'}</span>
                    <span>Purchased ${Utils.timeAgo(ur.purchasedAt)}</span>
                  </div>
                  <button class="btn btn--sm ${ur.active ? 'btn--ghost' : 'btn--primary'}" 
                          onclick="DashboardPage.toggleRig('${ur.id}')">
                    ${ur.active ? 'Pause' : 'Activate'}
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderCoinOptions(selectedCoinId) {
    return [
      `<option value="dcc" ${selectedCoinId === 'dcc' ? 'selected' : ''}>DCC</option>`,
      ...Store.getCoinMarket().map(coin => `
        <option value="${coin.id}" ${selectedCoinId === coin.id ? 'selected' : ''}>${coin.symbol}</option>
      `),
    ].join('');
  }

  function getLifePercent(userRig) {
    const normalizedRig = Mining.normalizeUserRig(userRig);
    return Math.max(0, Math.min(100, (normalizedRig.remainingLifeSeconds / normalizedRig.maxLifeSeconds) * 100));
  }

  function init() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    earningsHistory = [];

    // Start mining engine
    Mining.startMining(
      (stats) => {
        // Update dashboard values on each tick
        updateDashValues();
      },
      (bonusDCC, blockNum) => {
        // Block found!
        addFeedItem(`🎉 Block #${blockNum} discovered! Bonus: +${Utils.formatDCC(bonusDCC)}`, 'block');
        Utils.showToast(`⛏️ Block #${blockNum} mined! +${Utils.formatDCC(bonusDCC)} bonus!`, 'block', 5000);
      }
    );

    // Update dashboard every second
    updateInterval = setInterval(() => {
      updateDashValues();
      addMiningTick();
    }, 1000);
  }

  function updateDashValues() {
    const stats = Mining.getUserStats();
    if (!stats) return;

    const el = (id) => document.getElementById(id);
    if (el('dash-dc')) el('dash-dc').textContent = Utils.formatDC(stats.walletDC);
    if (el('dash-dcc')) el('dash-dcc').textContent = Utils.formatDCC(stats.walletDCC);
    if (el('dash-hashrate')) el('dash-hashrate').textContent = Utils.formatHashRate(stats.totalHashRate);
    if (el('dash-total-mined')) el('dash-total-mined').textContent = Utils.formatDCC(stats.totalMined);
    if (el('dash-dcc-sec')) el('dash-dcc-sec').textContent = Utils.formatNumber(stats.grossEarningsDCC, 4);
    if (el('dash-rate')) el('dash-rate').textContent = `${Utils.formatNumber(stats.marketRate, 2)} DC$/DCC`;

    // Track earnings history for sparkline
    earningsHistory.push(stats.walletDCC);
    if (earningsHistory.length > 60) earningsHistory.shift();
  }

  let tickCounter = 0;
  function addMiningTick() {
    tickCounter++;
    if (tickCounter % 5 !== 0) return; // Show a tick every 5 seconds

    const stats = Mining.getUserStats();
    if (!stats || stats.totalHashRate === 0) return;

    addFeedItem(`⛏️ Mining... +${Utils.formatDCC(stats.grossEarningsDCC * 5)} | Power: -${Utils.formatDC(stats.netPowerCostDCPerSecond * 5)}`, 'mining');
  }

  function addFeedItem(message, type = 'info') {
    const feed = document.getElementById('mining-feed');
    if (!feed) return;

    const item = document.createElement('div');
    item.className = `mining-feed__item mining-feed__item--${type}`;
    item.innerHTML = `
      <span class="mining-feed__time">${new Date().toLocaleTimeString()}</span>
      <span>${message}</span>
    `;

    feed.insertBefore(item, feed.firstChild);

    // Keep max 20 items
    while (feed.children.length > 20) {
      feed.removeChild(feed.lastChild);
    }

    // Animate in
    requestAnimationFrame(() => item.classList.add('mining-feed__item--visible'));
  }

  function toggleRig(userRigId) {
    Mining.toggleRig(userRigId);
    App.refreshPage();
    Utils.showToast('Rig status updated!', 'info');
  }

  function setRigTarget(userRigId, targetCoinId) {
    Mining.setRigTarget(userRigId, targetCoinId);
    App.refreshPage();
    Utils.showToast('Mining target updated!', 'success');
  }

  function showExchangeModal() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const rate = Store.getMarketRate();
    const maxDCC = user.walletDCC || 0;

    const overlay = Utils.createElement('div', 'modal-overlay modal-overlay--active');
    overlay.innerHTML = `
      <div class="modal exchange-modal">
        <h3 class="modal__title">💱 Exchange DCC → DC$</h3>
        <p class="modal__text">Current rate: <strong>1 DCC = ${Utils.formatDC(rate)}</strong></p>
        <p class="modal__text">Available: <strong>${Utils.formatDCC(maxDCC)}</strong></p>
        <div class="modal__input-group">
          <label>Amount of DCC to sell:</label>
          <input type="number" id="exchange-amount" class="modal__input" 
                 min="0" max="${maxDCC}" step="0.01" value="${Math.floor(maxDCC * 100) / 100}"
                 oninput="document.getElementById('exchange-preview').textContent = 'You will receive: ' + Utils.formatDC(parseFloat(this.value || 0) * ${rate})">
        </div>
        <p class="modal__preview" id="exchange-preview">You will receive: ${Utils.formatDC(maxDCC * rate)}</p>
        <div class="modal__actions">
          <button class="btn btn--ghost" id="exchange-cancel">Cancel</button>
          <button class="btn btn--accent" id="exchange-confirm">Exchange</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    overlay.querySelector('#exchange-confirm').addEventListener('click', () => {
      const amount = parseFloat(document.getElementById('exchange-amount').value);
      if (!amount || amount <= 0) {
        Utils.showToast('Enter a valid amount.', 'error');
        return;
      }
      const result = Mining.sellDCC(amount);
      if (result.success) {
        Utils.showToast(`💱 Sold ${Utils.formatDCC(amount)} for ${Utils.formatDC(result.dcEarned)}!`, 'success');
        overlay.remove();
        App.refreshPage();
        App.updateNav();
      } else {
        Utils.showToast(result.error, 'error');
      }
    });

    overlay.querySelector('#exchange-cancel').addEventListener('click', () => overlay.remove());
    overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
  }

  function destroy() {
    Mining.stopMining();
    if (updateInterval) clearInterval(updateInterval);
    updateInterval = null;
    earningsHistory = [];
    tickCounter = 0;
  }

  return { render, init, destroy, toggleRig, setRigTarget, showExchangeModal };
})();
