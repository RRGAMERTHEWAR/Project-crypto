// ============================================================
// DemocracyCraft Crypto - Client Support Tickets
// ============================================================

const SupportPage = (() => {
  function render() {
    const user = Auth.getCurrentUser();
    if (!user) {
      return `
        <section class="auth-required">
          <div class="auth-required__icon">?</div>
          <h2>Login Required</h2>
          <p>You need to be logged in to open and view support tickets.</p>
          <button class="btn btn--primary btn--lg" onclick="App.showAuthModal('login')">Log In</button>
        </section>
      `;
    }

    const tickets = Store.getTickets()
      .filter(ticket => ticket.username === user.username)
      .sort((a, b) => b.updatedAt - a.updatedAt);

    return `
      <section class="page-header">
        <div class="page-header__row">
          <div>
            <h1 class="page-header__title">Support Tickets</h1>
            <p class="page-header__subtitle">Open a ticket for account, mining, exchange, or partner support.</p>
          </div>
        </div>
      </section>

      <section class="support-layout">
        <div class="support-panel">
          <div class="support-panel__header">
            <h2>New Ticket</h2>
            <span>${user.minecraftAccount?.username || 'No Minecraft linked'}</span>
          </div>
          <div class="support-form">
            <label>Category</label>
            <select id="ticket-category" class="modal__input">
              <option>Account</option>
              <option>Mining Rigs</option>
              <option>Crypto Market</option>
              <option>Payments</option>
              <option>Partners</option>
              <option>Bug Report</option>
              <option>General</option>
            </select>

            <label>Priority</label>
            <select id="ticket-priority" class="modal__input">
              <option value="normal">Normal</option>
              <option value="low">Low</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>

            <label>Subject</label>
            <input type="text" id="ticket-subject" class="modal__input" placeholder="Short summary">

            <label>Message</label>
            <textarea id="ticket-message" class="modal__input support-textarea" placeholder="Describe what you need help with."></textarea>

            <button class="btn btn--primary btn--full" onclick="SupportPage.submitTicket()">Submit Ticket</button>
          </div>
        </div>

        <div class="support-panel">
          <div class="support-panel__header">
            <h2>Your Tickets</h2>
            <span>${tickets.length} total</span>
          </div>
          ${tickets.length === 0 ? `
            <div class="market-empty">You have not opened any tickets yet.</div>
          ` : `
            <div class="ticket-list">
              ${tickets.map(ticket => renderTicket(ticket)).join('')}
            </div>
          `}
        </div>
      </section>
    `;
  }

  function renderTicket(ticket) {
    return `
      <article class="ticket-card ticket-card--${ticket.status}">
        <div class="ticket-card__top">
          <div>
            <span class="ticket-card__meta">${ticket.category} • ${ticket.priority}</span>
            <h3>${ticket.subject}</h3>
          </div>
          <span class="ticket-status ticket-status--${ticket.status}">${ticket.status}</span>
        </div>
        <p>${ticket.message}</p>
        <div class="ticket-card__foot">
          <span>Opened ${Utils.timeAgo(ticket.createdAt)}</span>
          <span>Updated ${Utils.timeAgo(ticket.updatedAt)}</span>
        </div>
        ${(ticket.replies || []).length > 0 ? `
          <div class="ticket-replies">
            ${(ticket.replies || []).map(reply => `
              <div class="ticket-reply ticket-reply--${reply.role}">
                <strong>${reply.author}</strong>
                <span>${Utils.timeAgo(reply.createdAt)}</span>
                <p>${reply.message}</p>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </article>
    `;
  }

  function submitTicket() {
    const user = Auth.getCurrentUser();
    if (!user) return;

    const category = document.getElementById('ticket-category').value;
    const priority = document.getElementById('ticket-priority').value;
    const subject = document.getElementById('ticket-subject').value.trim();
    const message = document.getElementById('ticket-message').value.trim();

    if (!subject || !message) {
      Utils.showToast('Add a subject and message before submitting.', 'error');
      return;
    }

    Store.createTicket({
      username: user.username,
      minecraftUsername: user.minecraftAccount?.username || '',
      category,
      priority,
      subject,
      message,
    });

    Utils.showToast('Support ticket submitted.', 'success');
    App.refreshPage();
  }

  function init() {}
  function destroy() {}

  return { render, init, destroy, submitTicket };
})();
