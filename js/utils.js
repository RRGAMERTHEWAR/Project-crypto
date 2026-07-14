// ============================================================
// DemocracyCraft Crypto — Utility Functions
// ============================================================

const Utils = (() => {

  // Format numbers with commas and decimals
  function formatNumber(num, decimals = 2) {
    if (num === undefined || num === null || isNaN(num)) return '0';
    return parseFloat(num).toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  // Format DC$ currency
  function formatDC(amount) {
    return `DC$ ${formatNumber(amount, 2)}`;
  }

  // Format DCC currency
  function formatDCC(amount) {
    return `${formatNumber(amount, 4)} DCC`;
  }

  // Format hash rate
  function formatHashRate(rate) {
    if (rate >= 1000000) return `${formatNumber(rate / 1000000, 1)} MH/s`;
    if (rate >= 1000) return `${formatNumber(rate / 1000, 1)} KH/s`;
    return `${formatNumber(rate, 0)} H/s`;
  }

  // Format time ago
  function timeAgo(timestamp) {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  }

  // Format date
  function formatDate(timestamp) {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  // Animate counting up a number
  function animateCounter(element, target, duration = 1000, prefix = '', suffix = '', decimals = 2) {
    const start = parseFloat(element.dataset.currentValue || '0');
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * eased;

      element.textContent = `${prefix}${formatNumber(current, decimals)}${suffix}`;
      element.dataset.currentValue = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // Create element helper
  function createElement(tag, className, innerHTML) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (innerHTML) el.innerHTML = innerHTML;
    return el;
  }

  // Show toast notification
  function showToast(message, type = 'info', duration = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = createElement('div', `toast toast--${type}`);
    const icons = {
      success: '✅',
      error: '❌',
      info: 'ℹ️',
      warning: '⚠️',
      block: '⛏️',
    };

    toast.innerHTML = `
      <span class="toast__icon">${icons[type] || icons.info}</span>
      <span class="toast__message">${message}</span>
    `;

    container.appendChild(toast);

    // Trigger animation
    requestAnimationFrame(() => toast.classList.add('toast--visible'));

    setTimeout(() => {
      toast.classList.remove('toast--visible');
      toast.classList.add('toast--exit');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  }

  // Show confirmation modal
  function showConfirm(title, message, onConfirm, onCancel) {
    const overlay = createElement('div', 'modal-overlay modal-overlay--active');
    overlay.innerHTML = `
      <div class="modal confirm-modal">
        <h3 class="modal__title">${title}</h3>
        <p class="modal__text">${message}</p>
        <div class="modal__actions">
          <button class="btn btn--ghost" id="confirm-cancel">Cancel</button>
          <button class="btn btn--primary" id="confirm-ok">Confirm</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelector('#confirm-ok').addEventListener('click', () => {
      overlay.remove();
      if (onConfirm) onConfirm();
    });

    overlay.querySelector('#confirm-cancel').addEventListener('click', () => {
      overlay.remove();
      if (onCancel) onCancel();
    });

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.remove();
        if (onCancel) onCancel();
      }
    });
  }

  // Generate sparkline SVG
  function generateSparkline(data, width = 120, height = 40, color = '#00E676') {
    if (!data || data.length < 2) return '';
    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;
    const step = width / (data.length - 1);

    const points = data.map((val, i) => {
      const x = i * step;
      const y = height - ((val - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    }).join(' ');

    return `<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" class="sparkline">
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  // Throttle function
  function throttle(fn, delay) {
    let lastCall = 0;
    return function (...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        return fn.apply(this, args);
      }
    };
  }

  // Export transactions as CSV
  function exportCSV(transactions) {
    const headers = ['Date', 'Type', 'Amount', 'Currency', 'Description'];
    const rows = transactions.map(tx => [
      formatDate(tx.timestamp),
      tx.type,
      tx.amount,
      tx.currency,
      `"${tx.description.replace(/"/g, '""')}"`,
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dcc_transactions_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ─── Security: HTML Sanitization ───────────────────────
  function sanitizeHTML(str) {
    if (str === null || str === undefined) return '';
    const temp = document.createElement('div');
    temp.textContent = String(str);
    return temp.innerHTML;
  }

  function sanitizeText(str) {
    if (str === null || str === undefined) return '';
    return String(str).replace(/[<>"'&]/g, (char) => {
      const escapeMap = { '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;', '&': '&amp;' };
      return escapeMap[char] || char;
    });
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  return {
    formatNumber,
    formatDC,
    formatDCC,
    formatHashRate,
    timeAgo,
    formatDate,
    animateCounter,
    createElement,
    showToast,
    showConfirm,
    generateSparkline,
    throttle,
    exportCSV,
    sanitizeHTML,
    sanitizeText,
    validateEmail,
  };
})();
