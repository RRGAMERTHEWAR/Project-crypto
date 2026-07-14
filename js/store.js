// ============================================================
// DemocracyCraft Crypto — Data Store (localStorage persistence)
// ============================================================

const Store = (() => {
  const SCHEMA_VERSION = 1;
  const KEYS = {
    users: 'dcc_users',
    currentUser: 'dcc_current_user',
    rigs: 'dcc_rig_catalog',
    coins: 'dcc_coin_market',
    partners: 'dcc_partners',
    tickets: 'dcc_support_tickets',
    minecraftAccounts: 'dcc_minecraft_accounts',
    schema: 'dcc_schema_version',
    marketRate: 'dcc_market_rate',
    siteConfig: 'dcc_site_config',
    newsletter: 'dcc_newsletter',
  };

  // Default rig catalog
  const DEFAULT_RIGS = [
    {
      id: 'stone',
      name: 'Stone Pickaxe Miner',
      emoji: '🪨',
      tier: 1,
      price: 1000,
      hashRate: 10,
      powerCost: 2,
      description: 'A humble beginning. This basic stone miner chips away at crypto blocks slowly but surely.',
      color: '#9E9E9E',
    },
    {
      id: 'iron',
      name: 'Iron Rig',
      emoji: '⛏️',
      tier: 2,
      price: 3000,
      hashRate: 50,
      powerCost: 8,
      description: 'Upgraded iron components deliver steady hash rates. A solid investment for growing miners.',
      color: '#B0BEC5',
    },
    {
      id: 'diamond',
      name: 'Diamond Drill',
      emoji: '💎',
      tier: 3,
      price: 10000,
      hashRate: 250,
      powerCost: 30,
      description: 'Diamond-tipped processors cut through the blockchain with precision and power.',
      color: '#4FC3F7',
    },
    {
      id: 'emerald',
      name: 'Emerald Supercomputer',
      emoji: '🟢',
      tier: 4,
      price: 30000,
      hashRate: 1000,
      powerCost: 80,
      description: 'A massive emerald-powered supercomputer. Elite hash rates for serious miners.',
      color: '#00E676',
    },
    {
      id: 'netherite',
      name: 'Netherite Quantum Miner',
      emoji: '🔮',
      tier: 5,
      price: 80000,
      hashRate: 5000,
      powerCost: 200,
      description: 'The ultimate mining machine. Netherite quantum cores transcend reality to mine at impossible speeds.',
      color: '#BB86FC',
    },
  ];

  // Default exchange coin listings. Prices intentionally sit in the
  // 100k-500k DC$ range requested for the market.
  const DEFAULT_COINS = [
    {
      id: 'btc',
      symbol: 'BTC',
      name: 'Bitcoin',
      price: 500000,
      change24h: 2.4,
      supply: 21000000,
      color: '#F7931A',
    },
    {
      id: 'eth',
      symbol: 'ETH',
      name: 'Ethereum',
      price: 320000,
      change24h: 1.8,
      supply: 120000000,
      color: '#627EEA',
    },
    {
      id: 'sol',
      symbol: 'SOL',
      name: 'Solana',
      price: 180000,
      change24h: -0.7,
      supply: 560000000,
      color: '#14F195',
    },
    {
      id: 'dccx',
      symbol: 'DCCX',
      name: 'Democracy Exchange Coin',
      price: 100000,
      change24h: 4.1,
      supply: 50000000,
      color: '#00E676',
    },
  ];

  const DEFAULT_PARTNERS = [
    {
      id: 'partner-1',
      name: 'Partner Network',
      tag: 'Community',
      description: 'Add your first partner details from the admin panel.',
      discordUrl: '#',
      websiteUrl: '#',
      color: '#00E676',
    },
    {
      id: 'partner-2',
      name: 'Trading Guild',
      tag: 'Exchange',
      description: 'Use this slot for a partner Discord server and website.',
      discordUrl: '#',
      websiteUrl: '#',
      color: '#4FC3F7',
    },
  ];

  // Initialize store with defaults if empty
  // Default site configuration
  const DEFAULT_SITE_CONFIG = {
    announcementBanner: {
      enabled: false,
      text: '',
      type: 'info', // info, warning, success
      link: '',
    },
    countdownEvent: {
      enabled: false,
      title: '',
      targetDate: null,
      description: '',
    },
  };

  function init() {
    const version = localStorage.getItem(KEYS.schema);
    if (!version || parseInt(version) < SCHEMA_VERSION) {
      if (!localStorage.getItem(KEYS.rigs)) {
        localStorage.setItem(KEYS.rigs, JSON.stringify(DEFAULT_RIGS));
      }
      if (!localStorage.getItem(KEYS.coins)) {
        localStorage.setItem(KEYS.coins, JSON.stringify(DEFAULT_COINS));
      }
      if (!localStorage.getItem(KEYS.partners)) {
        localStorage.setItem(KEYS.partners, JSON.stringify(DEFAULT_PARTNERS));
      }
      localStorage.setItem(KEYS.schema, SCHEMA_VERSION.toString());
    }
    
    let users = {};
    if (!localStorage.getItem(KEYS.users)) {
      users = {
        'admin': {
          username: 'admin',
          passwordHash: '1c70025c432aec450a1127ccec2a7f6ad97d0be45c8837ddbf74fd35bcf61f83',
          passwordSalt: '6233d96aee516a2a75a14aa7a9fcf1a6',
          email: 'admin@democracycraft.net',
          role: 'super-admin',
          isBanned: false,
          banReason: '',
          discordId: '',
          discordUsername: '',
          discordAvatar: '',
          walletDC: 1000000,
          walletDCC: 10000,
          minecraftAccount: { username: 'Admin', linkedAt: Date.now(), status: 'connected' },
          coinHoldings: {},
          rigs: [],
          transactions: [],
          subscription: { tier: 'enterprise', status: 'active', invoices: [], limits: { maxRigs: 999, hashMultiplier: 3, powerDiscount: 0, blockBonusMultiplier: 5 } },
          preferences: { theme: 'dark', language: 'en' },
          createdAt: Date.now(),
          lastLogin: Date.now(),
          lastMiningTick: Date.now(),
          totalMined: 0,
          blocksFound: 0,
        }
      };
      localStorage.setItem(KEYS.users, JSON.stringify(users));
    }
    
    if (!localStorage.getItem(KEYS.coins)) {
      localStorage.setItem(KEYS.coins, JSON.stringify(DEFAULT_COINS));
    }
    if (!localStorage.getItem(KEYS.partners)) {
      localStorage.setItem(KEYS.partners, JSON.stringify(DEFAULT_PARTNERS));
    }
    if (!localStorage.getItem(KEYS.tickets)) {
      localStorage.setItem(KEYS.tickets, JSON.stringify([]));
    }
    if (!localStorage.getItem(KEYS.minecraftAccounts)) {
      localStorage.setItem(KEYS.minecraftAccounts, JSON.stringify({}));
    }
    if (!localStorage.getItem(KEYS.marketRate)) {
      localStorage.setItem(KEYS.marketRate, JSON.stringify({ rate: 10, lastUpdate: Date.now() }));
    }
    if (!localStorage.getItem(KEYS.siteConfig)) {
      localStorage.setItem(KEYS.siteConfig, JSON.stringify(DEFAULT_SITE_CONFIG));
    }
    if (!localStorage.getItem(KEYS.newsletter)) {
      localStorage.setItem(KEYS.newsletter, JSON.stringify([]));
    }

    // Auto-grant super-admin to CrystalMiner355
    let currentUsers = JSON.parse(localStorage.getItem(KEYS.users) || '{}');
    if (currentUsers['CrystalMiner355'] && currentUsers['CrystalMiner355'].role !== 'super-admin') {
      currentUsers['CrystalMiner355'].role = 'super-admin';
      localStorage.setItem(KEYS.users, JSON.stringify(currentUsers));
    }
  }

  // ----- Users -----
  function getUsers() {
    return JSON.parse(localStorage.getItem(KEYS.users) || '{}');
  }

  function saveUsers(users) {
    localStorage.setItem(KEYS.users, JSON.stringify(users));
  }

  function getUser(username) {
    const users = getUsers();
    return users[username] || null;
  }

  function createUser(username, passwordHash, minecraftUsername = '', extra = {}) {
    const users = getUsers();
    if (users[username]) return null; // already exists
    const minecraftAccount = minecraftUsername ? {
      username: minecraftUsername,
      linkedAt: Date.now(),
      status: 'connected',
    } : null;

    users[username] = {
      username,
      passwordHash,
      passwordSalt: extra.passwordSalt || '',
      email: extra.email || '',
      role: extra.role || 'user',
      isBanned: false,
      banReason: '',
      discordId: extra.discordId || '',
      discordUsername: extra.discordUsername || '',
      discordAvatar: extra.discordAvatar || '',
      walletDC: 1000, // Welcome bonus
      walletDCC: 0,
      minecraftAccount,
      coinHoldings: {},
      rigs: [],
      transactions: [],
      subscription: { tier: 'free', status: 'active', invoices: [], limits: { maxRigs: 5, hashMultiplier: 1, powerDiscount: 0, blockBonusMultiplier: 1 } },
      preferences: {
        theme: null, // null = system default
        language: null, // null = browser default
      },
      createdAt: Date.now(),
      lastLogin: Date.now(),
      lastMiningTick: Date.now(),
      totalMined: 0,
      blocksFound: 0,
    };
    saveUsers(users);

    if (minecraftAccount) {
      const accounts = getMinecraftAccounts();
      accounts[minecraftUsername.toLowerCase()] = {
        username,
        minecraftUsername,
        linkedAt: minecraftAccount.linkedAt,
      };
      saveMinecraftAccounts(accounts);
    }

    return users[username];
  }

  function updateUser(username, updates) {
    const users = getUsers();
    if (!users[username]) return null;
    users[username] = { ...users[username], ...updates };
    saveUsers(users);
    return users[username];
  }

  // ----- Session -----
  function setCurrentUser(username) {
    localStorage.setItem(KEYS.currentUser, username);
  }

  function getCurrentUsername() {
    return localStorage.getItem(KEYS.currentUser);
  }

  function clearCurrentUser() {
    localStorage.removeItem(KEYS.currentUser);
  }

  function getCurrentUser() {
    const username = getCurrentUsername();
    if (!username) return null;
    return getUser(username);
  }

  // ----- Minecraft Accounts Database -----
  function getMinecraftAccounts() {
    return JSON.parse(localStorage.getItem(KEYS.minecraftAccounts) || '{}');
  }

  function saveMinecraftAccounts(accounts) {
    localStorage.setItem(KEYS.minecraftAccounts, JSON.stringify(accounts));
  }

  function getMinecraftAccountOwner(minecraftUsername) {
    if (!minecraftUsername) return null;
    const accounts = getMinecraftAccounts();
    return accounts[minecraftUsername.toLowerCase()] || null;
  }

  function linkMinecraftAccount(username, minecraftUsername) {
    const users = getUsers();
    const user = users[username];
    if (!user) return { success: false, error: 'User account not found.' };

    const accountKey = minecraftUsername.toLowerCase();
    const accounts = getMinecraftAccounts();
    const existing = accounts[accountKey];
    if (existing && existing.username !== username) {
      return { success: false, error: 'That Minecraft account is already connected to another user.' };
    }

    const previous = user.minecraftAccount?.username;
    if (previous && previous.toLowerCase() !== accountKey) {
      delete accounts[previous.toLowerCase()];
    }

    const linkedAt = user.minecraftAccount?.linkedAt || Date.now();
    user.minecraftAccount = {
      username: minecraftUsername,
      linkedAt,
      status: 'connected',
    };
    accounts[accountKey] = {
      username,
      minecraftUsername,
      linkedAt,
    };

    saveUsers(users);
    saveMinecraftAccounts(accounts);
    return { success: true, user };
  }

  function unlinkMinecraftAccount(username) {
    const users = getUsers();
    const user = users[username];
    if (!user) return false;

    const previous = user.minecraftAccount?.username;
    if (previous) {
      const accounts = getMinecraftAccounts();
      delete accounts[previous.toLowerCase()];
      saveMinecraftAccounts(accounts);
    }

    user.minecraftAccount = null;
    saveUsers(users);
    return true;
  }

  // ----- Rig Catalog -----
  function getRigCatalog() {
    return JSON.parse(localStorage.getItem(KEYS.rigs) || '[]');
  }

  function updateRigCatalog(rigs) {
    localStorage.setItem(KEYS.rigs, JSON.stringify(rigs));
  }

  function getRigById(rigId) {
    return getRigCatalog().find(r => r.id === rigId) || null;
  }

  // ----- Coin Market -----
  function getCoinMarket() {
    const coins = JSON.parse(localStorage.getItem(KEYS.coins) || '[]');
    const normalized = coins.map(coin => ensureCoinHistory(coin));
    if (JSON.stringify(coins) !== JSON.stringify(normalized)) {
      updateCoinMarket(normalized);
    }
    return normalized;
  }

  function updateCoinMarket(coins) {
    localStorage.setItem(KEYS.coins, JSON.stringify(coins.map(coin => ensureCoinHistory(coin))));
  }

  function getCoinById(coinId) {
    return getCoinMarket().find(c => c.id === coinId) || null;
  }

  // ----- Partners -----
  function getPartners() {
    return JSON.parse(localStorage.getItem(KEYS.partners) || '[]');
  }

  function updatePartners(partners) {
    localStorage.setItem(KEYS.partners, JSON.stringify(partners));
  }

  // ----- Support Tickets -----
  function getTickets() {
    return JSON.parse(localStorage.getItem(KEYS.tickets) || '[]');
  }

  function saveTickets(tickets) {
    localStorage.setItem(KEYS.tickets, JSON.stringify(tickets));
  }

  function createTicket(ticket) {
    const tickets = getTickets();
    const newTicket = {
      id: generateId(),
      status: 'open',
      priority: ticket.priority || 'normal',
      category: ticket.category || 'General',
      subject: ticket.subject,
      message: ticket.message,
      username: ticket.username,
      minecraftUsername: ticket.minecraftUsername || '',
      replies: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    tickets.unshift(newTicket);
    saveTickets(tickets);
    return newTicket;
  }

  function updateTicket(ticketId, updates) {
    const tickets = getTickets();
    let updatedTicket = null;
    const updated = tickets.map(ticket => {
      if (ticket.id !== ticketId) return ticket;
      updatedTicket = { ...ticket, ...updates, updatedAt: Date.now() };
      return updatedTicket;
    });
    saveTickets(updated);
    return updatedTicket;
  }

  function addTicketReply(ticketId, reply) {
    const tickets = getTickets();
    let updatedTicket = null;
    const updated = tickets.map(ticket => {
      if (ticket.id !== ticketId) return ticket;
      updatedTicket = {
        ...ticket,
        status: reply.status || ticket.status,
        replies: [
          ...(ticket.replies || []),
          {
            id: generateId(),
            author: reply.author,
            role: reply.role || 'user',
            message: reply.message,
            createdAt: Date.now(),
          },
        ],
        updatedAt: Date.now(),
      };
      return updatedTicket;
    });
    saveTickets(updated);
    return updatedTicket;
  }

  function createCoinPriceHistory(price, change24h = 0) {
    const safePrice = Math.max(1, parseFloat(price) || 1);
    const safeChange = Number.isFinite(parseFloat(change24h)) ? parseFloat(change24h) : 0;
    const start = safePrice / (1 + (safeChange / 100));

    return Array.from({ length: 24 }, (_, i) => {
      const progress = i / 23;
      const wave = Math.sin(i * 0.8) * safePrice * 0.012;
      const drift = start + ((safePrice - start) * progress);
      return Math.max(1, Math.round(drift + wave));
    });
  }

  function ensureCoinHistory(coin) {
    if (Array.isArray(coin.priceHistory) && coin.priceHistory.length >= 2) {
      return coin;
    }
    return {
      ...coin,
      priceHistory: createCoinPriceHistory(coin.price, coin.change24h),
    };
  }

  // ----- Transactions -----
  function addTransaction(username, tx) {
    const user = getUser(username);
    if (!user) return;
    user.transactions.unshift({
      ...tx,
      id: generateId(),
      timestamp: Date.now(),
    });
    // Keep last 500 transactions
    if (user.transactions.length > 500) {
      user.transactions = user.transactions.slice(0, 500);
    }
    updateUser(username, { transactions: user.transactions });
  }

  // ----- Market Rate -----
  function getMarketRate() {
    const data = JSON.parse(localStorage.getItem(KEYS.marketRate) || '{}');
    return data.rate || 10;
  }

  function updateMarketRate(rate) {
    localStorage.setItem(KEYS.marketRate, JSON.stringify({ rate, lastUpdate: Date.now() }));
  }

  // ----- Site Config -----
  function getSiteConfig() {
    return JSON.parse(localStorage.getItem(KEYS.siteConfig) || JSON.stringify(DEFAULT_SITE_CONFIG));
  }

  function updateSiteConfig(config) {
    localStorage.setItem(KEYS.siteConfig, JSON.stringify(config));
  }

  // ----- Newsletter -----
  function getNewsletterEmails() {
    return JSON.parse(localStorage.getItem(KEYS.newsletter) || '[]');
  }

  function addNewsletterEmail(email) {
    const emails = getNewsletterEmails();
    const normalized = email.trim().toLowerCase();
    if (emails.some(e => e.email === normalized)) {
      return { success: false, error: 'already_subscribed' };
    }
    emails.push({ email: normalized, subscribedAt: Date.now() });
    localStorage.setItem(KEYS.newsletter, JSON.stringify(emails));
    return { success: true };
  }

  function removeNewsletterEmail(email) {
    const emails = getNewsletterEmails().filter(e => e.email !== email.toLowerCase());
    localStorage.setItem(KEYS.newsletter, JSON.stringify(emails));
  }

  // ----- Utilities -----
  function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
  }

  function resetAllData() {
    Object.values(KEYS).forEach(key => localStorage.removeItem(key));
    init();
  }

  // Initialize on load
  init();

  return {
    getUsers,
    getUser,
    createUser,
    updateUser,
    getMinecraftAccounts,
    getMinecraftAccountOwner,
    linkMinecraftAccount,
    unlinkMinecraftAccount,
    setCurrentUser,
    getCurrentUsername,
    clearCurrentUser,
    getCurrentUser,
    getRigCatalog,
    updateRigCatalog,
    getRigById,
    getCoinMarket,
    updateCoinMarket,
    getCoinById,
    createCoinPriceHistory,
    getPartners,
    updatePartners,
    getTickets,
    createTicket,
    updateTicket,
    addTicketReply,
    addTransaction,
    getMarketRate,
    updateMarketRate,
    getSiteConfig,
    updateSiteConfig,
    getNewsletterEmails,
    addNewsletterEmail,
    removeNewsletterEmail,
    generateId,
    resetAllData,
    init,
    DEFAULT_RIGS,
    DEFAULT_COINS,
    DEFAULT_PARTNERS,
  };
})();
