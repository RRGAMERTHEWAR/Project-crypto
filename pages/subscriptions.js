// ============================================================
// DemocracyCraft Crypto — Subscription Plans Page
// ============================================================

const SubscriptionsPage = (() => {

  const PLANS = [
    {
      id: 'free',
      nameKey: 'subs.free',
      price: 0,
      color: '#94a3b8',
      icon: '🪨',
      features: [
        '5 active mining rigs',
        'Standard hash rates',
        'Basic support (48h response)',
        'Market access',
        'Transaction history',
      ],
      limits: { maxRigs: 5, hashMultiplier: 1, powerDiscount: 0, blockBonusMultiplier: 1 },
    },
    {
      id: 'pro',
      nameKey: 'subs.pro',
      price: 5000,
      color: '#00E676',
      icon: '💎',
      popular: true,
      features: [
        '25 active mining rigs',
        '1.5× hash rate multiplier',
        '10% power cost discount',
        'Priority support (12h response)',
        'Advanced analytics dashboard',
        '2× block discovery bonus',
      ],
      limits: { maxRigs: 25, hashMultiplier: 1.5, powerDiscount: 0.1, blockBonusMultiplier: 2 },
    },
    {
      id: 'enterprise',
      nameKey: 'subs.enterprise',
      price: 20000,
      color: '#BB86FC',
      icon: '🔮',
      features: [
        'Unlimited mining rigs',
        '3× hash rate multiplier',
        '25% power cost discount',
        'VIP support (1h response)',
        'Full analytics + export',
        '5× block discovery bonus',
        'Custom rig naming',
        'Early access to new features',
      ],
      limits: { maxRigs: Infinity, hashMultiplier: 3, powerDiscount: 0.25, blockBonusMultiplier: 5 },
    },
  ];

  function render() {
    const user = Auth.getCurrentUser();
    const t = I18n.t;

    if (!user) {
      return `
        <section class="auth-required">
          <div class="auth-required__icon">🔒</div>
          <h2>${t('common.login_required')}</h2>
          <p>${t('common.login_required_text')}</p>
          <button class="btn btn--primary btn--lg" onclick="App.showAuthModal('login')">${t('nav.login')}</button>
        </section>
      `;
    }

    const currentPlan = user.subscription?.tier || 'free';
    const renewalDate = user.subscription?.renewalDate;

    return `
      <section class="page-header">
        <h1 class="page-header__title">💎 ${t('subs.title')}</h1>
        <p class="page-header__subtitle">${t('subs.subtitle')}</p>
      </section>

      ${currentPlan !== 'free' && renewalDate ? `
        <div class="subs-status">
          <div class="subs-status__plan">
            <span class="subs-status__label">Active Plan:</span>
            <strong>${t('subs.' + currentPlan)}</strong>
          </div>
          <div class="subs-status__renewal">
            <span>Next renewal:</span>
            <strong>${Utils.formatDate(renewalDate)}</strong>
          </div>
          <button class="btn btn--ghost btn--sm" onclick="SubscriptionsPage.cancelPlan()">
            ${t('subs.cancel')}
          </button>
        </div>
      ` : ''}

      <div class="subs-grid">
        ${PLANS.map(plan => renderPlanCard(plan, currentPlan, user)).join('')}
      </div>

      ${renderInvoiceHistory(user)}
    `;
  }

  function renderPlanCard(plan, currentPlan, user) {
    const t = I18n.t;
    const isCurrent = currentPlan === plan.id;
    const planIndex = PLANS.findIndex(p => p.id === plan.id);
    const currentIndex = PLANS.findIndex(p => p.id === currentPlan);
    const isUpgrade = planIndex > currentIndex;
    const isDowngrade = planIndex < currentIndex;

    let actionBtn = '';
    if (isCurrent) {
      actionBtn = `<button class="btn btn--ghost btn--lg btn--full" disabled>${t('subs.current')}</button>`;
    } else if (plan.id === 'free') {
      if (currentPlan !== 'free') {
        actionBtn = `<button class="btn btn--ghost btn--lg btn--full" onclick="SubscriptionsPage.changePlan('${plan.id}')">${t('subs.downgrade')}</button>`;
      }
    } else if (isUpgrade) {
      actionBtn = `<button class="btn btn--primary btn--lg btn--full" onclick="SubscriptionsPage.changePlan('${plan.id}')">${t('subs.upgrade')}</button>`;
    } else if (isDowngrade) {
      actionBtn = `<button class="btn btn--ghost btn--lg btn--full" onclick="SubscriptionsPage.changePlan('${plan.id}')">${t('subs.downgrade')}</button>`;
    }

    return `
      <div class="subs-card ${isCurrent ? 'subs-card--current' : ''} ${plan.popular ? 'subs-card--popular' : ''}" style="--plan-color: ${plan.color}">
        ${plan.popular ? '<div class="subs-card__badge">Most Popular</div>' : ''}
        <div class="subs-card__icon">${plan.icon}</div>
        <h3 class="subs-card__name">${t(plan.nameKey)}</h3>
        <div class="subs-card__price">
          ${plan.price === 0 ? `<span class="subs-card__amount">Free</span>` : `
            <span class="subs-card__currency">DC$</span>
            <span class="subs-card__amount">${Utils.formatNumber(plan.price, 0)}</span>
            <span class="subs-card__period">${t('subs.monthly')}</span>
          `}
        </div>
        <ul class="subs-card__features">
          ${plan.features.map(f => `<li class="subs-card__feature">✓ ${f}</li>`).join('')}
        </ul>
        <div class="subs-card__action">
          ${actionBtn}
        </div>
      </div>
    `;
  }

  function renderInvoiceHistory(user) {
    const invoices = user.subscription?.invoices || [];
    if (invoices.length === 0) return '';

    return `
      <div class="subs-invoices">
        <h2 class="dash-section__title">📜 Invoice History</h2>
        <div class="history-table-wrap">
          <table class="history-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Plan</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${invoices.map(inv => `
                <tr>
                  <td>${Utils.formatDate(inv.date)}</td>
                  <td>${inv.plan}</td>
                  <td>${Utils.formatDC(inv.amount)}</td>
                  <td><span class="badge badge--${inv.status === 'paid' ? 'admin' : 'user'}">${inv.status}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function changePlan(planId) {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const plan = PLANS.find(p => p.id === planId);
    if (!plan) return;

    const currentPlan = user.subscription?.tier || 'free';
    if (currentPlan === planId) return;

    if (plan.price > 0 && user.walletDC < plan.price) {
      Utils.showToast(`Insufficient DC$. You need ${Utils.formatDC(plan.price)} but only have ${Utils.formatDC(user.walletDC)}.`, 'error');
      return;
    }

    const action = PLANS.findIndex(p => p.id === planId) > PLANS.findIndex(p => p.id === currentPlan) ? 'Upgrade' : 'Downgrade';

    Utils.showConfirm(
      `${action} to ${I18n.t(plan.nameKey)}?`,
      plan.price > 0
        ? `<p>This will charge <strong>${Utils.formatDC(plan.price)}</strong> from your wallet (monthly).</p>`
        : `<p>You'll be moved to the free plan. Premium benefits will be removed.</p>`,
      () => {
        const username = Store.getCurrentUsername();
        const currentUser = Store.getUser(username);

        const invoice = {
          id: Store.generateId(),
          date: Date.now(),
          plan: I18n.t(plan.nameKey),
          amount: plan.price,
          status: 'paid',
        };

        const subscription = {
          tier: planId,
          startDate: Date.now(),
          renewalDate: plan.price > 0 ? Date.now() + (30 * 24 * 60 * 60 * 1000) : null,
          status: 'active',
          limits: plan.limits,
          invoices: [...(currentUser.subscription?.invoices || []), ...(plan.price > 0 ? [invoice] : [])],
        };

        const updates = { subscription };
        if (plan.price > 0) {
          updates.walletDC = currentUser.walletDC - plan.price;
        }

        Store.updateUser(username, updates);

        if (plan.price > 0) {
          Store.addTransaction(username, {
            type: 'subscription',
            amount: plan.price,
            currency: 'DC$',
            description: `💎 ${action}d to ${I18n.t(plan.nameKey)} plan`,
          });
        }

        Utils.showToast(`${action}d to ${I18n.t(plan.nameKey)}! 🎉`, 'success');
        App.refreshPage();
        App.updateNav();
      }
    );
  }

  function cancelPlan() {
    const user = Auth.getCurrentUser();
    if (!user || !user.subscription || user.subscription.tier === 'free') return;

    Utils.showConfirm(
      'Cancel Subscription?',
      '<p>You will be moved to the Free plan. Your premium benefits will be removed at the end of the current billing period.</p>',
      () => {
        const username = Store.getCurrentUsername();
        Store.updateUser(username, {
          subscription: {
            ...user.subscription,
            tier: 'free',
            status: 'cancelled',
            renewalDate: null,
            limits: PLANS[0].limits,
          },
        });

        Store.addTransaction(username, {
          type: 'subscription',
          amount: 0,
          currency: 'DC$',
          description: '❌ Subscription cancelled — reverted to Free plan',
        });

        Utils.showToast('Subscription cancelled. You are now on the Free plan.', 'info');
        App.refreshPage();
      }
    );
  }

  function init() {}
  function destroy() {}

  return { render, init, destroy, changePlan, cancelPlan };
})();
