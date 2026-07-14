// ============================================================
// DemocracyCraft Crypto — Mining Rig Shop
// ============================================================

const ShopPage = (() => {
  let sortBy = 'tier';

  function render() {
    const user = Auth.getCurrentUser();
    const rigs = getSortedRigs();

    return `
      <section class="page-header">
        <h1 class="page-header__title">⛏️ Mining Rig Shop</h1>
        <p class="page-header__subtitle">Choose your weapon. Higher tiers = faster mining = bigger profits.</p>
      </section>

      ${user ? `
        <div class="shop-wallet-bar">
          <div class="shop-wallet-bar__balance">
            <span class="shop-wallet-bar__label">Your Balance:</span>
            <span class="shop-wallet-bar__value">${Utils.formatDC(user.walletDC)}</span>
          </div>
          <div class="shop-wallet-bar__rigs">
            <span class="shop-wallet-bar__label">Your Rigs:</span>
            <span class="shop-wallet-bar__value">${(user.rigs || []).length}</span>
          </div>
        </div>
      ` : `
        <div class="shop-auth-banner">
          <p>🔒 <a href="#" onclick="App.showAuthModal('login'); return false;">Log in</a> or <a href="#" onclick="App.showAuthModal('signup'); return false;">Sign up</a> to purchase mining rigs.</p>
        </div>
      `}

      <div class="shop-controls">
        <div class="shop-controls__sort">
          <span class="shop-controls__label">Sort by:</span>
          <button class="btn btn--sm ${sortBy === 'tier' ? 'btn--primary' : 'btn--ghost'}" onclick="ShopPage.setSort('tier')">Tier</button>
          <button class="btn btn--sm ${sortBy === 'price' ? 'btn--primary' : 'btn--ghost'}" onclick="ShopPage.setSort('price')">Price</button>
          <button class="btn btn--sm ${sortBy === 'hashRate' ? 'btn--primary' : 'btn--ghost'}" onclick="ShopPage.setSort('hashRate')">Hash Rate</button>
          <button class="btn btn--sm ${sortBy === 'roi' ? 'btn--primary' : 'btn--ghost'}" onclick="ShopPage.setSort('roi')">ROI</button>
        </div>
      </div>

      <div class="shop-grid">
        ${rigs.map(rig => renderRigCard(rig, user)).join('')}
      </div>

      <section class="shop-info">
        <h2 class="section-title">Understanding Mining Economics</h2>
        <div class="shop-info__grid">
          <div class="shop-info__card">
            <h3>💡 Hash Rate</h3>
            <p>Hash rate determines how fast your rig mines DCC. Higher hash rate = more DCC per second.</p>
          </div>
          <div class="shop-info__card">
            <h3>⚡ Power Cost</h3>
            <p>Each rig consumes DC$ per hour for power. This is deducted from your DC$ wallet automatically.</p>
          </div>
          <div class="shop-info__card">
            <h3>📈 ROI Period</h3>
            <p>Estimated time to earn back your rig's purchase price through mining, based on current market rates.</p>
          </div>
          <div class="shop-info__card">
            <h3>🎲 Block Bonuses</h3>
            <p>Higher hash rates increase your chance of discovering blocks — earning 10x bonus rewards!</p>
          </div>
        </div>
      </section>
    `;
  }

  function renderRigCard(rig, user) {
    const earningsPerHour = rig.hashRate * Mining.REWARD_PER_HASH * 3600;
    const marketRate = Store.getMarketRate();
    const earningsDCPerHour = earningsPerHour * marketRate;
    const netEarningsDCPerHour = earningsDCPerHour - rig.powerCost;
    const roiHours = netEarningsDCPerHour > 0 ? rig.price / netEarningsDCPerHour : Infinity;
    const canAfford = user && user.walletDC >= rig.price;
    const ownedCount = user ? (user.rigs || []).filter(r => r.rigId === rig.id).length : 0;

    return `
      <div class="rig-card" style="--rig-color: ${rig.color}">
        <div class="rig-card__header">
          <span class="rig-card__tier">Tier ${rig.tier}</span>
          ${ownedCount > 0 ? `<span class="rig-card__owned">Owned: ${ownedCount}</span>` : ''}
        </div>
        <div class="rig-card__visual">
          <div class="rig-card__emoji">${rig.emoji}</div>
          <div class="rig-card__glow"></div>
        </div>
        <h3 class="rig-card__name">${rig.name}</h3>
        <p class="rig-card__desc">${rig.description}</p>
        <div class="rig-card__stats">
          <div class="rig-card__stat">
            <span class="rig-card__stat-label">Hash Rate</span>
            <span class="rig-card__stat-value">${Utils.formatHashRate(rig.hashRate)}</span>
          </div>
          <div class="rig-card__stat">
            <span class="rig-card__stat-label">Power Cost</span>
            <span class="rig-card__stat-value">${Utils.formatDC(rig.powerCost)}/hr</span>
          </div>
          <div class="rig-card__stat">
            <span class="rig-card__stat-label">DCC/Hour</span>
            <span class="rig-card__stat-value">${Utils.formatNumber(earningsPerHour, 2)}</span>
          </div>
          <div class="rig-card__stat">
            <span class="rig-card__stat-label">Net DC$/Hour</span>
            <span class="rig-card__stat-value ${netEarningsDCPerHour > 0 ? 'text-green' : 'text-red'}">${netEarningsDCPerHour > 0 ? '+' : ''}${Utils.formatDC(netEarningsDCPerHour)}</span>
          </div>
          <div class="rig-card__stat rig-card__stat--full">
            <span class="rig-card__stat-label">Est. ROI</span>
            <span class="rig-card__stat-value">${roiHours === Infinity ? '∞' : `~${Math.ceil(roiHours)} hours`}</span>
          </div>
        </div>
        <div class="rig-card__footer">
          <div class="rig-card__price">${Utils.formatDC(rig.price)}</div>
          ${user ? `
            <div class="rig-card__quantity">
              <label for="rig-qty-${rig.id}">Qty</label>
              <input type="number" id="rig-qty-${rig.id}" class="modal__input modal__input--sm" min="1" step="1" value="1">
            </div>
            <button class="btn ${canAfford ? 'btn--primary' : 'btn--disabled'}" 
                    onclick="ShopPage.purchaseRig('${rig.id}')"
                    ${!canAfford ? 'disabled' : ''}>
              ${canAfford ? '🛒 Purchase' : '💸 Can\'t Afford'}
            </button>
          ` : `
            <button class="btn btn--ghost" onclick="App.showAuthModal('signup')">
              Sign Up to Buy
            </button>
          `}
        </div>
      </div>
    `;
  }

  function getSortedRigs() {
    const rigs = [...Store.getRigCatalog()];
    const marketRate = Store.getMarketRate();

    switch (sortBy) {
      case 'price':
        return rigs.sort((a, b) => a.price - b.price);
      case 'hashRate':
        return rigs.sort((a, b) => b.hashRate - a.hashRate);
      case 'roi':
        return rigs.sort((a, b) => {
          const aNet = (a.hashRate * Mining.REWARD_PER_HASH * 3600 * marketRate) - a.powerCost;
          const bNet = (b.hashRate * Mining.REWARD_PER_HASH * 3600 * marketRate) - b.powerCost;
          const aROI = aNet > 0 ? a.price / aNet : Infinity;
          const bROI = bNet > 0 ? b.price / bNet : Infinity;
          return aROI - bROI;
        });
      default:
        return rigs.sort((a, b) => a.tier - b.tier);
    }
  }

  function setSort(by) {
    sortBy = by;
    App.refreshPage();
  }

  function purchaseRig(rigId) {
    const rig = Store.getRigById(rigId);
    if (!rig) return;

    const quantity = Math.max(1, Math.floor(parseFloat(document.getElementById(`rig-qty-${rigId}`)?.value || '1')));
    const totalPrice = rig.price * quantity;
    const totalHashRate = rig.hashRate * quantity;
    const totalPowerCost = rig.powerCost * quantity;

    Utils.showConfirm(
      `Purchase ${quantity}x ${rig.name}?`,
      `<p>This will cost <strong>${Utils.formatDC(totalPrice)}</strong> from your wallet.</p>
       <p>Total Hash Rate: <strong>${Utils.formatHashRate(totalHashRate)}</strong></p>
       <p>Total Power Cost: <strong>${Utils.formatDC(totalPowerCost)}/hr</strong></p>`,
      () => {
        const result = Mining.buyRig(rigId, quantity);
        if (result.success) {
          Utils.showToast(`${rig.emoji} ${result.quantity}x ${rig.name} purchased!`, 'success');
          App.refreshPage();
          App.updateNav();
        } else {
          Utils.showToast(result.error, 'error');
        }
      }
    );
  }

  function init() {
    document.querySelectorAll('.rig-card').forEach((card, i) => {
      card.style.setProperty('--delay', `${i * 0.1}s`);
      setTimeout(() => card.classList.add('animate-in'), 50);
    });
  }

  function destroy() {}

  return { render, init, destroy, setSort, purchaseRig };
})();
