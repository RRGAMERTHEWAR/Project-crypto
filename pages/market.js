// ============================================================
// DemocracyCraft Crypto - Exchange Market
// ============================================================

const MarketPage = (() => {
  let sortBy = 'price-desc';
  let selectedCoinId = null;

  function render() {
    const user = Auth.getCurrentUser();
    const coins = getSortedCoins();
    if (!selectedCoinId || !coins.some(coin => coin.id === selectedCoinId)) {
      selectedCoinId = coins[0]?.id || null;
    }

    const selectedCoin = coins.find(coin => coin.id === selectedCoinId) || coins[0];
    const holdings = user ? (user.coinHoldings || {}) : {};
    const portfolioValue = user ? getPortfolioValue(holdings) : 0;
    const marketCap = coins.reduce((sum, coin) => sum + (coin.price * coin.supply), 0);
    const gainers = coins.filter(coin => coin.change24h >= 0).length;

    return `
      <section class="market-terminal">
        <div class="market-terminal__topbar">
          <div>
            <span class="market-terminal__eyebrow">Live Exchange</span>
            <h1>Crypto Spot Market</h1>
          </div>
          <div class="market-terminal__balances">
            <span>Cash</span>
            <strong>${user ? Utils.formatDC(user.walletDC) : 'Login required'}</strong>
            <span>Portfolio</span>
            <strong>${user ? Utils.formatDC(portfolioValue) : Utils.formatDC(0)}</strong>
          </div>
        </div>

        ${user ? '' : `
          <div class="shop-auth-banner market-terminal__auth">
            <p>Log in or sign up to trade on the exchange.</p>
            <button class="btn btn--primary btn--sm" onclick="App.showAuthModal('signup')">Create Account</button>
          </div>
        `}

        <div class="market-ticker">
          ${coins.map(coin => `
            <button class="market-ticker__item ${selectedCoin?.id === coin.id ? 'market-ticker__item--active' : ''}" onclick="MarketPage.selectCoin('${coin.id}')">
              <span>${coin.symbol}</span>
              <strong>${Utils.formatDC(coin.price)}</strong>
              <em class="${coin.change24h >= 0 ? 'text-green' : 'text-red'}">${coin.change24h >= 0 ? '+' : ''}${coin.change24h.toFixed(1)}%</em>
            </button>
          `).join('')}
        </div>

        <div class="market-overview">
          <div>
            <span>Total Market Cap</span>
            <strong>${Utils.formatDC(marketCap)}</strong>
          </div>
          <div>
            <span>Listed Assets</span>
            <strong>${coins.length}</strong>
          </div>
          <div>
            <span>Advancing</span>
            <strong>${gainers}</strong>
          </div>
          <div>
            <span>Declining</span>
            <strong>${coins.length - gainers}</strong>
          </div>
        </div>

        <div class="market-layout">
          ${renderMarketsTable(coins, selectedCoin)}
          ${selectedCoin ? renderChartPanel(selectedCoin) : ''}
          ${selectedCoin ? renderTradePanel(selectedCoin, user, holdings) : ''}
        </div>

        ${user ? renderPortfolio(user, coins) : ''}
      </section>
    `;
  }

  function renderMarketsTable(coins, selectedCoin) {
    return `
      <section class="market-panel market-panel--markets">
        <div class="market-panel__header">
          <h2>Markets</h2>
          <select class="market-sort-select" onchange="MarketPage.setSort(this.value)">
            <option value="price-desc" ${sortBy === 'price-desc' ? 'selected' : ''}>Price high to low</option>
            <option value="price-asc" ${sortBy === 'price-asc' ? 'selected' : ''}>Price low to high</option>
            <option value="change" ${sortBy === 'change' ? 'selected' : ''}>Top movers</option>
            <option value="symbol" ${sortBy === 'symbol' ? 'selected' : ''}>Symbol</option>
          </select>
        </div>
        <div class="market-table">
          <div class="market-table__row market-table__row--head">
            <span>Pair</span>
            <span>Price</span>
            <span>24h</span>
          </div>
          ${coins.map(coin => `
            <button class="market-table__row ${selectedCoin?.id === coin.id ? 'market-table__row--active' : ''}" onclick="MarketPage.selectCoin('${coin.id}')">
              <span>
                <strong>${coin.symbol}</strong>
                <small>${coin.name}</small>
              </span>
              <span>${Utils.formatDC(coin.price)}</span>
              <span class="${coin.change24h >= 0 ? 'text-green' : 'text-red'}">${coin.change24h >= 0 ? '+' : ''}${coin.change24h.toFixed(1)}%</span>
            </button>
          `).join('')}
        </div>
      </section>
    `;
  }

  function renderChartPanel(coin) {
    const history = coin.priceHistory || Store.createCoinPriceHistory(coin.price, coin.change24h);
    const high = Math.max(...history);
    const low = Math.min(...history);
    const open = history[0];
    const volume = coin.supply * 0.0007;

    return `
      <section class="market-panel market-panel--chart" style="--coin-color: ${coin.color}">
        <div class="chart-header">
          <div class="market-card__identity">
            <div class="market-card__logo">${coin.symbol.slice(0, 1)}</div>
            <div>
              <h2>${coin.symbol}/DC$</h2>
              <span>${coin.name}</span>
            </div>
          </div>
          <div class="chart-header__price">
            <strong>${Utils.formatDC(coin.price)}</strong>
            <span class="${coin.change24h >= 0 ? 'text-green' : 'text-red'}">${coin.change24h >= 0 ? '+' : ''}${coin.change24h.toFixed(1)}%</span>
          </div>
        </div>
        <div class="market-chart-large">
          ${Utils.generateSparkline(history, 760, 260, coin.color)}
        </div>
        <div class="chart-stats">
          <div><span>Open</span><strong>${Utils.formatDC(open)}</strong></div>
          <div><span>High</span><strong>${Utils.formatDC(high)}</strong></div>
          <div><span>Low</span><strong>${Utils.formatDC(low)}</strong></div>
          <div><span>Volume</span><strong>${Utils.formatNumber(volume, 0)}</strong></div>
        </div>
      </section>
    `;
  }

  function renderTradePanel(coin, user, holdings) {
    const owned = holdings[coin.id] || 0;
    const value = owned * coin.price;
    const defaultAmount = user ? Math.max(0.0001, Math.min(0.01, user.walletDC / coin.price)).toFixed(4) : '0.0010';

    return `
      <aside class="market-panel market-panel--ticket">
        <div class="market-panel__header">
          <h2>Order Ticket</h2>
          <span>${coin.symbol}/DC$</span>
        </div>
        <div class="order-ticket__tabs">
          <button class="order-ticket__tab order-ticket__tab--buy">Buy</button>
          <button class="order-ticket__tab order-ticket__tab--sell">Sell</button>
        </div>
        <div class="order-ticket__field">
          <label>Amount ${coin.symbol}</label>
          <input type="number" id="coin-amount-${coin.id}" class="modal__input" min="0.0001" step="0.0001" value="${defaultAmount}">
        </div>
        <div class="order-ticket__quote">
          <span>Market price</span>
          <strong>${Utils.formatDC(coin.price)}</strong>
          <span>Available</span>
          <strong>${user ? Utils.formatDC(user.walletDC) : Utils.formatDC(0)}</strong>
          <span>Owned</span>
          <strong>${Utils.formatNumber(owned, 4)} ${coin.symbol}</strong>
          <span>Position value</span>
          <strong>${Utils.formatDC(value)}</strong>
        </div>
        ${user ? `
          <div class="order-ticket__actions">
            <button class="btn btn--primary" onclick="MarketPage.buyCoin('${coin.id}')">Buy ${coin.symbol}</button>
            <button class="btn btn--ghost" onclick="MarketPage.sellCoin('${coin.id}')" ${owned <= 0 ? 'disabled' : ''}>Sell ${coin.symbol}</button>
          </div>
        ` : `
          <button class="btn btn--primary btn--full" onclick="App.showAuthModal('login')">Log In to Trade</button>
        `}
      </aside>
    `;
  }

  function renderPortfolio(user, coins) {
    const holdings = user.coinHoldings || {};
    const ownedCoins = coins.filter(coin => (holdings[coin.id] || 0) > 0);
    const recentTrades = (user.transactions || []).filter(tx => tx.type === 'coin-buy' || tx.type === 'coin-sell').slice(0, 6);

    return `
      <div class="market-bottom-grid">
        <section class="market-panel">
          <div class="market-panel__header">
            <h2>Portfolio</h2>
            <span>${ownedCoins.length} positions</span>
          </div>
          ${ownedCoins.length === 0 ? `
            <div class="market-empty">No open positions yet.</div>
          ` : `
            <div class="portfolio-list">
              ${ownedCoins.map(coin => `
                <div class="portfolio-list__row">
                  <span><strong>${coin.symbol}</strong><small>${coin.name}</small></span>
                  <span>${Utils.formatNumber(holdings[coin.id], 4)}</span>
                  <span>${Utils.formatDC(holdings[coin.id] * coin.price)}</span>
                </div>
              `).join('')}
            </div>
          `}
        </section>
        <section class="market-panel">
          <div class="market-panel__header">
            <h2>Recent Orders</h2>
            <button class="btn btn--sm btn--ghost" onclick="App.navigate('history')">History</button>
          </div>
          ${recentTrades.length === 0 ? `
            <div class="market-empty">No coin orders yet.</div>
          ` : `
            <div class="orders-list">
              ${recentTrades.map(tx => `
                <div class="orders-list__row">
                  <span class="${tx.type === 'coin-buy' ? 'text-red' : 'text-green'}">${tx.type === 'coin-buy' ? 'BUY' : 'SELL'}</span>
                  <strong>${tx.description}</strong>
                  <em>${Utils.formatDC(tx.amount)}</em>
                </div>
              `).join('')}
            </div>
          `}
        </section>
      </div>
    `;
  }

  function getSortedCoins() {
    const coins = [...Store.getCoinMarket()];
    switch (sortBy) {
      case 'price-asc':
        return coins.sort((a, b) => a.price - b.price);
      case 'change':
        return coins.sort((a, b) => b.change24h - a.change24h);
      case 'symbol':
        return coins.sort((a, b) => a.symbol.localeCompare(b.symbol));
      default:
        return coins.sort((a, b) => b.price - a.price);
    }
  }

  function getPortfolioValue(holdings) {
    return Store.getCoinMarket().reduce((total, coin) => total + ((holdings[coin.id] || 0) * coin.price), 0);
  }

  function getTradeAmount(coinId) {
    const input = document.getElementById(`coin-amount-${coinId}`);
    const amount = parseFloat(input?.value || '0');
    return Number.isFinite(amount) ? amount : 0;
  }

  function selectCoin(coinId) {
    selectedCoinId = coinId;
    App.refreshPage();
  }

  function buyCoin(coinId) {
    const result = tradeCoin(coinId, 'buy', getTradeAmount(coinId));
    Utils.showToast(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      App.refreshPage();
      App.updateNav();
    }
  }

  function sellCoin(coinId) {
    const result = tradeCoin(coinId, 'sell', getTradeAmount(coinId));
    Utils.showToast(result.message, result.success ? 'success' : 'error');
    if (result.success) {
      App.refreshPage();
      App.updateNav();
    }
  }

  function tradeCoin(coinId, side, amount) {
    const username = Store.getCurrentUsername();
    if (!username) return { success: false, message: 'Log in to trade coins.' };
    if (!amount || amount <= 0) return { success: false, message: 'Enter a valid coin amount.' };

    const user = Store.getUser(username);
    const coin = Store.getCoinById(coinId);
    if (!user || !coin) return { success: false, message: 'Coin listing was not found.' };

    const holdings = { ...(user.coinHoldings || {}) };
    const currentAmount = holdings[coinId] || 0;
    const totalValue = amount * coin.price;

    if (side === 'buy') {
      if (user.walletDC < totalValue) {
        return { success: false, message: `You need ${Utils.formatDC(totalValue)} to buy ${amount} ${coin.symbol}.` };
      }

      holdings[coinId] = currentAmount + amount;
      Store.updateUser(username, {
        walletDC: user.walletDC - totalValue,
        coinHoldings: holdings,
      });
      Store.addTransaction(username, {
        type: 'coin-buy',
        amount: totalValue,
        currency: 'DC$',
        description: `Bought ${Utils.formatNumber(amount, 4)} ${coin.symbol}`,
        coinId,
        coinAmount: amount,
        coinPrice: coin.price,
      });

      return { success: true, message: `Bought ${Utils.formatNumber(amount, 4)} ${coin.symbol}.` };
    }

    if (currentAmount < amount) {
      return { success: false, message: `You only own ${Utils.formatNumber(currentAmount, 4)} ${coin.symbol}.` };
    }

    const nextAmount = currentAmount - amount;
    if (nextAmount > 0) holdings[coinId] = nextAmount;
    else delete holdings[coinId];

    Store.updateUser(username, {
      walletDC: user.walletDC + totalValue,
      coinHoldings: holdings,
    });
    Store.addTransaction(username, {
      type: 'coin-sell',
      amount: totalValue,
      currency: 'DC$',
      description: `Sold ${Utils.formatNumber(amount, 4)} ${coin.symbol}`,
      coinId,
      coinAmount: amount,
      coinPrice: coin.price,
    });

    return { success: true, message: `Sold ${Utils.formatNumber(amount, 4)} ${coin.symbol}.` };
  }

  function setSort(by) {
    sortBy = by;
    App.refreshPage();
  }

  function init() {}
  function destroy() {}

  return { render, init, destroy, setSort, selectCoin, buyCoin, sellCoin };
})();
