// ============================================================
// DemocracyCraft Crypto — Authentication System (v2)
// Multi-role, SHA-256 hashing, Discord mock, rate limiting
// ============================================================

const Auth = (() => {
  // Role hierarchy (higher index = more power)
  const ROLES = ['user', 'moderator', 'admin', 'super-admin'];

  // Rate limiting
  const MAX_ATTEMPTS = 5;
  const LOCKOUT_MS = 15 * 60 * 1000; // 15 minutes
  let loginAttempts = {};

  // ─── Password Hashing (SHA-256 via Web Crypto API) ───────
  async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const data = encoder.encode(salt + password);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(buffer));
    return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  }

  function generateSalt() {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
  }

  // Legacy hash for backward compatibility with existing users
  function legacyHash(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return hash.toString(36);
  }

  // ─── Password Strength Validation ────────────────────────
  function validatePasswordStrength(password) {
    if (!password || password.length < 8) {
      return { valid: false, error: I18n.t('auth.password_strength') };
    }
    // Require at least one uppercase, one number, one special char
    if (!/[A-Z]/.test(password)) {
      return { valid: false, error: I18n.t('auth.password_strength') };
    }
    if (!/[0-9]/.test(password)) {
      return { valid: false, error: I18n.t('auth.password_strength') };
    }
    if (!/[^A-Za-z0-9]/.test(password)) {
      return { valid: false, error: I18n.t('auth.password_strength') };
    }
    return { valid: true };
  }

  // ─── Rate Limiting ───────────────────────────────────────
  function checkRateLimit(identifier) {
    const now = Date.now();
    const record = loginAttempts[identifier];
    if (!record) return { allowed: true };

    // Clear expired lockout
    if (record.lockedUntil && now > record.lockedUntil) {
      delete loginAttempts[identifier];
      return { allowed: true };
    }

    if (record.lockedUntil) {
      const secondsLeft = Math.ceil((record.lockedUntil - now) / 1000);
      return { allowed: false, secondsLeft };
    }

    return { allowed: true };
  }

  function recordAttempt(identifier) {
    const now = Date.now();
    if (!loginAttempts[identifier]) {
      loginAttempts[identifier] = { count: 0, firstAttempt: now };
    }
    loginAttempts[identifier].count++;

    if (loginAttempts[identifier].count >= MAX_ATTEMPTS) {
      loginAttempts[identifier].lockedUntil = now + LOCKOUT_MS;
    }
  }

  function clearAttempts(identifier) {
    delete loginAttempts[identifier];
  }

  // ─── Minecraft Username Validation ───────────────────────
  function validateMinecraftUsername(minecraftUsername, required = false) {
    minecraftUsername = (minecraftUsername || '').trim();
    if (!minecraftUsername && !required) return { success: true, minecraftUsername: '' };
    if (!minecraftUsername) {
      return { success: false, error: 'Minecraft username is required.' };
    }
    if (minecraftUsername.length < 3 || minecraftUsername.length > 16) {
      return { success: false, error: 'Minecraft username must be 3-16 characters.' };
    }
    if (!/^[A-Za-z0-9_]+$/.test(minecraftUsername)) {
      return { success: false, error: 'Minecraft username can only contain letters, numbers, and underscores.' };
    }
    return { success: true, minecraftUsername };
  }

  // ─── Signup ──────────────────────────────────────────────
  async function signup(username, password, minecraftUsername, email = '') {
    username = Utils.sanitizeText(username.trim().toLowerCase());

    if (!username || username.length < 3) {
      return { success: false, error: 'Username must be at least 3 characters.' };
    }
    if (username.length > 20) {
      return { success: false, error: 'Username must be 20 characters or less.' };
    }
    if (!/^[a-z0-9_]+$/.test(username)) {
      return { success: false, error: 'Username can only contain letters, numbers, and underscores.' };
    }

    const strengthCheck = validatePasswordStrength(password);
    if (!strengthCheck.valid) {
      return { success: false, error: strengthCheck.error };
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    const minecraftValidation = validateMinecraftUsername(minecraftUsername, true);
    if (!minecraftValidation.success) return minecraftValidation;

    const linkedMinecraft = Store.getMinecraftAccountOwner(minecraftValidation.minecraftUsername);
    if (linkedMinecraft) {
      return { success: false, error: 'That Minecraft account is already connected to another user.' };
    }

    const existing = Store.getUser(username);
    if (existing) {
      return { success: false, error: 'Username already exists. Try logging in instead.' };
    }

    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const user = Store.createUser(username, passwordHash, minecraftValidation.minecraftUsername, {
      passwordSalt: salt,
      email: Utils.sanitizeText(email),
    });

    if (!user) {
      return { success: false, error: 'Failed to create account. Please try again.' };
    }

    // Add welcome bonus transaction
    Store.addTransaction(username, {
      type: 'bonus',
      amount: 1000,
      currency: 'DC$',
      description: '🎉 Welcome bonus — start your mining journey!',
    });

    Store.setCurrentUser(username);
    return { success: true, user };
  }

  // ─── Login ───────────────────────────────────────────────
  async function login(username, password, minecraftUsername = '') {
    username = Utils.sanitizeText(username.trim().toLowerCase());

    // Rate limit check
    const rateCheck = checkRateLimit(username);
    if (!rateCheck.allowed) {
      return { success: false, error: I18n.t('auth.rate_limited', { seconds: rateCheck.secondsLeft }) };
    }

    if (!username || !password) {
      return { success: false, error: 'Please enter both username and password.' };
    }

    const user = Store.getUser(username);
    if (!user) {
      recordAttempt(username);
      return { success: false, error: 'Account not found. Sign up first!' };
    }

    // Check ban status
    if (user.isBanned) {
      return { success: false, error: I18n.t('auth.banned') + (user.banReason ? ` Reason: ${Utils.sanitizeText(user.banReason)}` : '') };
    }

    // Try new SHA-256 hash first, fall back to legacy hash
    let passwordMatch = false;
    if (user.passwordSalt) {
      const hash = await hashPassword(password, user.passwordSalt);
      passwordMatch = (hash === user.passwordHash);
    } else {
      // Legacy password check
      passwordMatch = (legacyHash(password) === user.passwordHash);
      // Upgrade to new hash if legacy matches
      if (passwordMatch) {
        const salt = generateSalt();
        const newHash = await hashPassword(password, salt);
        Store.updateUser(username, { passwordHash: newHash, passwordSalt: salt });
      }
    }

    if (!passwordMatch) {
      recordAttempt(username);
      return { success: false, error: 'Incorrect password. Try again.' };
    }

    // Successful login — clear rate limit
    clearAttempts(username);

    const minecraftValidation = validateMinecraftUsername(minecraftUsername, false);
    if (!minecraftValidation.success) return minecraftValidation;

    if (minecraftValidation.minecraftUsername) {
      const linkResult = Store.linkMinecraftAccount(username, minecraftValidation.minecraftUsername);
      if (!linkResult.success) return linkResult;

      Store.addTransaction(username, {
        type: 'account',
        amount: 0,
        currency: 'DC$',
        description: `Connected Minecraft account ${minecraftValidation.minecraftUsername}`,
      });
    }

    // Process offline mining earnings before updating lastLogin
    Mining.processOfflineEarnings(username);

    Store.updateUser(username, { lastLogin: Date.now() });
    Store.setCurrentUser(username);
    return { success: true, user: Store.getUser(username) };
  }

  // ─── Discord Mock Login ──────────────────────────────────
  function loginWithDiscord() {
    // Simulate Discord OAuth popup
    const discordId = 'discord_' + Store.generateId();
    const adjectives = ['Crystal', 'Shadow', 'Emerald', 'Nether', 'Diamond', 'Golden', 'Cosmic', 'Quantum'];
    const nouns = ['Miner', 'Builder', 'Crafter', 'Explorer', 'Knight', 'Wizard', 'Dragon', 'Phoenix'];
    const discordUsername = adjectives[Math.floor(Math.random() * adjectives.length)] +
                           nouns[Math.floor(Math.random() * nouns.length)] +
                           Math.floor(Math.random() * 999);

    const username = discordUsername.toLowerCase().replace(/[^a-z0-9_]/g, '');

    // Check if Discord user already exists
    const users = Store.getUsers();
    const existingUser = Object.values(users).find(u => u.discordId === discordId);

    if (existingUser) {
      if (existingUser.isBanned) {
        return { success: false, error: I18n.t('auth.banned') };
      }
      Mining.processOfflineEarnings(existingUser.username);
      Store.updateUser(existingUser.username, { lastLogin: Date.now() });
      Store.setCurrentUser(existingUser.username);
      return { success: true, user: Store.getUser(existingUser.username), isNew: false };
    }

    // Create new Discord-linked user
    const salt = generateSalt();
    const user = Store.createUser(username, '', '', {
      passwordSalt: salt,
      discordId,
      discordUsername,
      discordAvatar: `https://cdn.discordapp.com/embed/avatars/${Math.floor(Math.random() * 5)}.png`,
      email: `${username}@discord.mock`,
    });

    if (!user) {
      return { success: false, error: 'Failed to create Discord account.' };
    }

    Store.addTransaction(username, {
      type: 'bonus',
      amount: 1000,
      currency: 'DC$',
      description: '🎉 Welcome bonus — signed up via Discord!',
    });

    Store.setCurrentUser(username);
    return { success: true, user, isNew: true };
  }

  // ─── Password Reset ─────────────────────────────────────
  async function resetPassword(username, newPassword) {
    username = Utils.sanitizeText(username.trim().toLowerCase());

    const user = Store.getUser(username);
    if (!user) {
      return { success: false, error: 'Account not found.' };
    }

    const strengthCheck = validatePasswordStrength(newPassword);
    if (!strengthCheck.valid) {
      return { success: false, error: strengthCheck.error };
    }

    const salt = generateSalt();
    const hash = await hashPassword(newPassword, salt);
    Store.updateUser(username, { passwordHash: hash, passwordSalt: salt });

    return { success: true };
  }

  // ─── Logout ──────────────────────────────────────────────
  function logout() {
    const username = Store.getCurrentUsername();
    if (username) {
      Store.updateUser(username, { lastMiningTick: Date.now() });
    }
    Store.clearCurrentUser();
  }

  // ─── Session State ──────────────────────────────────────
  function isLoggedIn() {
    return !!Store.getCurrentUsername();
  }

  function getCurrentUser() {
    return Store.getCurrentUser();
  }

  // ─── Role System ────────────────────────────────────────
  function getRoleIndex(role) {
    const idx = ROLES.indexOf(role);
    return idx >= 0 ? idx : 0;
  }

  function hasMinRole(requiredRole) {
    const user = getCurrentUser();
    if (!user) return false;
    return getRoleIndex(user.role) >= getRoleIndex(requiredRole);
  }

  function isAdmin() {
    return hasMinRole('admin');
  }

  function isModerator() {
    return hasMinRole('moderator');
  }

  function isSuperAdmin() {
    return hasMinRole('super-admin');
  }

  function setUserRole(username, newRole) {
    if (!ROLES.includes(newRole)) return false;
    Store.updateUser(username, { role: newRole });
    return true;
  }

  function banUser(username, reason = '') {
    Store.updateUser(username, { isBanned: true, banReason: Utils.sanitizeText(reason) });
  }

  function unbanUser(username) {
    Store.updateUser(username, { isBanned: false, banReason: '' });
  }

  function getRoles() {
    return [...ROLES];
  }

  return {
    signup,
    login,
    loginWithDiscord,
    resetPassword,
    logout,
    isLoggedIn,
    getCurrentUser,
    hasMinRole,
    isAdmin,
    isModerator,
    isSuperAdmin,
    setUserRole,
    banUser,
    unbanUser,
    getRoles,
    validatePasswordStrength,
  };
})();
