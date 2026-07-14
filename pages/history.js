// ============================================================
// DemocracyCraft Crypto — Transaction History
// ============================================================

const HistoryPage = (() => {
  let filterType = 'all';
  let currentPage = 1;
  const PAGE_SIZE = 15;

  function render() {
    const user = Auth.getCurrentUser();
    if (!user) {
      return `
        <section class="auth-required">
          <div class="auth-required__icon">🔒</div>
          <h2>Login Required</h2>
          <p>You need to be logged in to view transaction history.</p>
          <button class="btn btn--primary btn--lg" onclick="App.showAuthModal('login')">Log In</button>
        </section>
      `;
    }

    const transactions = getFilteredTransactions(user);
    const totalPages = Math.ceil(transactions.length / PAGE_SIZE);
    const paginated = transactions.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

    return `
      <section class="page-header">
        <div class="page-header__row">
          <div>
            <h1 class="page-header__title">📜 Transaction History</h1>
            <p class="page-header__subtitle">${transactions.length} transaction${transactions.length !== 1 ? 's' : ''} found</p>
          </div>
          <button class="btn btn--ghost" onclick="HistoryPage.exportAll()">
            📥 Export CSV
          </button>
        </div>
      </section>

      <div class="history-filters">
        <button class="btn btn--sm ${filterType === 'all' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('all')">All</button>
        <button class="btn btn--sm ${filterType === 'coin-buy' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('coin-buy')">Coin Buys</button>
        <button class="btn btn--sm ${filterType === 'coin-sell' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('coin-sell')">Coin Sells</button>
        <button class="btn btn--sm ${filterType === 'purchase' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('purchase')">🛒 Purchases</button>
        <button class="btn btn--sm ${filterType === 'mining' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('mining')">⛏️ Mining</button>
        <button class="btn btn--sm ${filterType === 'block' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('block')">🎉 Blocks</button>
        <button class="btn btn--sm ${filterType === 'exchange' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('exchange')">💱 Exchange</button>
        <button class="btn btn--sm ${filterType === 'bonus' ? 'btn--primary' : 'btn--ghost'}" onclick="HistoryPage.setFilter('bonus')">🎁 Bonus</button>
      </div>

      ${paginated.length === 0 ? `
        <div class="empty-state">
          <div class="empty-state__icon">📜</div>
          <h3>No Transactions</h3>
          <p>No transactions match your current filter.</p>
        </div>
      ` : `
        <div class="history-table-wrap">
          <table class="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Description</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              ${paginated.map(tx => `
                <tr class="history-table__row history-table__row--${tx.type}">
                  <td class="history-table__date">${Utils.formatDate(tx.timestamp)}</td>
                  <td>
                    <span class="history-table__type history-table__type--${tx.type}">
                      ${getTypeBadge(tx.type)}
                    </span>
                  </td>
                  <td class="history-table__desc">${tx.description}</td>
                  <td class="history-table__amount ${getAmountClass(tx)}">
                    ${getAmountPrefix(tx)}${tx.currency === 'DCC' ? Utils.formatDCC(tx.amount) : Utils.formatDC(tx.amount)}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        ${totalPages > 1 ? `
          <div class="pagination">
            <button class="btn btn--sm btn--ghost" ${currentPage <= 1 ? 'disabled' : ''} onclick="HistoryPage.goToPage(${currentPage - 1})">← Prev</button>
            <span class="pagination__info">Page ${currentPage} of ${totalPages}</span>
            <button class="btn btn--sm btn--ghost" ${currentPage >= totalPages ? 'disabled' : ''} onclick="HistoryPage.goToPage(${currentPage + 1})">Next →</button>
          </div>
        ` : ''}
      `}
    `;
  }

  function getFilteredTransactions(user) {
    const txs = user.transactions || [];
    if (filterType === 'all') return txs;
    return txs.filter(tx => tx.type === filterType);
  }

  function getTypeBadge(type) {
    const badges = {
      'coin-buy': 'Coin Buy',
      'coin-sell': 'Coin Sell',
      purchase: '🛒 Purchase',
      mining: '⛏️ Mining',
      block: '🎉 Block',
      exchange: '💱 Exchange',
      bonus: '🎁 Bonus',
    };
    return badges[type] || type;
  }

  function getAmountClass(tx) {
    if (tx.type === 'purchase' || tx.type === 'coin-buy') return 'text-red';
    if (tx.type === 'mining' || tx.type === 'block' || tx.type === 'bonus' || tx.type === 'exchange' || tx.type === 'coin-sell') return 'text-green';
    return '';
  }

  function getAmountPrefix(tx) {
    if (tx.type === 'purchase' || tx.type === 'coin-buy') return '-';
    return '+';
  }

  function setFilter(type) {
    filterType = type;
    currentPage = 1;
    App.refreshPage();
  }

  function goToPage(page) {
    currentPage = page;
    App.refreshPage();
  }

  function exportAll() {
    const user = Auth.getCurrentUser();
    if (!user || !user.transactions) return;
    Utils.exportCSV(user.transactions);
    Utils.showToast('Transactions exported!', 'success');
  }

  function init() {}
  function destroy() {
    filterType = 'all';
    currentPage = 1;
  }

  return { render, init, destroy, setFilter, goToPage, exportAll };
})();
