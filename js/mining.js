// ============================================================
// DemocracyCraft Crypto — Mining Engine
// ============================================================

const Mining = (() => {
  let miningInterval = null;
  let blockCheckInterval = null;
  let marketFluctuationInterval = null;

  // Reward rate: DCC earned per hash
  const REWARD_PER_HASH = 0.001; // 1 hash = 0.001 DCC
  const TICK_INTERVAL = 1000; // 1 second
  const BLOCK_CHECK_INTERVAL = 5000; // Check for block every 5 seconds
  const MARKET_FLUCTUATION_INTERVAL = 30000; // Market rate changes every 30s
  const DEFAULT_RIG_LIFE_SECONDS = 7 * 24 * 60 * 60; // 7 days of active mining
  const DEFAULT_TARGET_COIN = 'dcc';

  // Calculate net earnings per second for a set of rigs
  function calculateEarningsPerSecond(rigs) {
    const catalog = Store.getRigCatalog();
    const coinMarket = Store.getCoinMarket();
    const marketRate = Store.getMarketRate();
    let totalHashRate = 0;
    let totalPowerCost = 0;
    const rewardsByCoin = {};

    rigs.forEach(userRig => {
      const normalizedRig = normalizeUserRig(userRig);
      if (!normalizedRig.active || normalizedRig.remainingLifeSeconds <= 0) return;
      const rigData = catalog.find(r => r.id === userRig.rigId);
      if (rigData) {
        totalHashRate += rigData.hashRate;
        totalPowerCost += rigData.powerCost;

        const dccEquivalent = rigData.hashRate * REWARD_PER_HASH;
        const targetCoinId = normalizedRig.targetCoinId || DEFAULT_TARGET_COIN;
        if (targetCoinId === DEFAULT_TARGET_COIN) {
          rewardsByCoin.dcc = (rewardsByCoin.dcc || 0) + dccEquivalent;
        } else {
          const coin = coinMarket.find(c => c.id === targetCoinId);
          if (coin) {
            rewardsByCoin[targetCoinId] = (rewardsByCoin[targetCoinId] || 0) + ((dccEquivalent * marketRate) / coin.price);
          } else {
            rewardsByCoin.dcc = (rewardsByCoin.dcc || 0) + dccEquivalent;
          }
        }
      }
    });

    const grossEarningsDCC = totalHashRate * REWARD_PER_HASH;
    const powerCostDCPerSecond = totalPowerCost / 3600; // Convert hourly to per-second

    return {
      totalHashRate,
      totalPowerCost,
      grossEarningsDCC,
      powerCostDCPerSecond,
      netEarningsDCCPerSecond: grossEarningsDCC,
      netPowerCostDCPerSecond: powerCostDCPerSecond,
      rewardsByCoin,
    };
  }

  // Process offline earnings when user logs back in
  function processOfflineEarnings(username) {
    const user = Store.getUser(username);
    if (!user || !user.rigs || user.rigs.length === 0) return;

    const now = Date.now();
    const elapsed = (now - (user.lastMiningTick || now)) / 1000; // seconds

    if (elapsed < 2) return; // Skip if less than 2 seconds

    // Cap offline earnings at 24 hours
    const cappedElapsed = Math.min(elapsed, 86400);

    const stats = calculateEarningsPerSecond(user.rigs);
    if (stats.totalHashRate === 0) return;

    const earnedDCC = stats.netEarningsDCCPerSecond * cappedElapsed;
    const powerCostDC = stats.netPowerCostDCPerSecond * cappedElapsed;

    // Ensure user can afford power costs
    const affordableSeconds = user.walletDC >= powerCostDC
      ? cappedElapsed
      : user.walletDC / stats.netPowerCostDCPerSecond;

    const finalDCC = stats.netEarningsDCCPerSecond * affordableSeconds;
    const finalPowerCost = stats.netPowerCostDCPerSecond * affordableSeconds;

    if (finalDCC > 0) {
      const rewardUpdates = calculateRewardUpdates(user, stats, affordableSeconds);
      Store.updateUser(username, {
        walletDCC: rewardUpdates.walletDCC,
        walletDC: user.walletDC - finalPowerCost,
        coinHoldings: rewardUpdates.coinHoldings,
        rigs: applyRigWear(user.rigs, affordableSeconds),
        totalMined: (user.totalMined || 0) + finalDCC,
        lastMiningTick: now,
      });

      const hours = Math.floor(affordableSeconds / 3600);
      const mins = Math.floor((affordableSeconds % 3600) / 60);
      const timeStr = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

      Store.addTransaction(username, {
        type: 'mining',
        amount: finalDCC,
        currency: 'DCC',
        description: `⛏️ Offline mining earnings (${timeStr})`,
        powerCost: finalPowerCost,
      });
    }
  }

  // Start real-time mining simulation
  function startMining(onTick, onBlockFound) {
    stopMining();

    // Mining tick — runs every second
    miningInterval = setInterval(() => {
      const username = Store.getCurrentUsername();
      if (!username) return;

      const user = Store.getUser(username);
      if (!user || !user.rigs || user.rigs.length === 0) return;

      const stats = calculateEarningsPerSecond(user.rigs);
      if (stats.totalHashRate === 0) return;

      // Check if user can afford power
      if (user.walletDC < stats.netPowerCostDCPerSecond) {
        if (onTick) onTick({ ...stats, insufficientPower: true });
        return;
      }

      const rewardUpdates = calculateRewardUpdates(user, stats, 1);

      // Credit earnings and wear down active miners
      Store.updateUser(username, {
        walletDCC: rewardUpdates.walletDCC,
        walletDC: user.walletDC - stats.netPowerCostDCPerSecond,
        coinHoldings: rewardUpdates.coinHoldings,
        rigs: applyRigWear(user.rigs, 1),
        totalMined: (user.totalMined || 0) + stats.netEarningsDCCPerSecond,
        lastMiningTick: Date.now(),
      });

      if (onTick) onTick(stats);
    }, TICK_INTERVAL);

    // Block discovery check — random exciting events
    blockCheckInterval = setInterval(() => {
      const username = Store.getCurrentUsername();
      if (!username) return;

      const user = Store.getUser(username);
      if (!user || !user.rigs || user.rigs.length === 0) return;

      const stats = calculateEarningsPerSecond(user.rigs);
      if (stats.totalHashRate === 0) return;

      // Higher hash rate = higher chance of finding a block
      const chance = Math.min(stats.totalHashRate / 10000, 0.3);
      if (Math.random() < chance) {
        // Block found! Bonus reward
        const bonusDCC = stats.totalHashRate * REWARD_PER_HASH * 10;
        Store.updateUser(username, {
          walletDCC: (user.walletDCC || 0) + bonusDCC,
          totalMined: (user.totalMined || 0) + bonusDCC,
          blocksFound: (user.blocksFound || 0) + 1,
        });

        Store.addTransaction(username, {
          type: 'block',
          amount: bonusDCC,
          currency: 'DCC',
          description: `🎉 Block #${((user.blocksFound || 0) + 1).toLocaleString()} mined! Bonus reward!`,
        });

        if (onBlockFound) onBlockFound(bonusDCC, (user.blocksFound || 0) + 1);
      }
    }, BLOCK_CHECK_INTERVAL);

    // Market rate fluctuation
    marketFluctuationInterval = setInterval(() => {
      const currentRate = Store.getMarketRate();
      const change = (Math.random() - 0.48) * 2; // Slight upward bias
      const newRate = Math.max(5, Math.min(50, currentRate + change));
      Store.updateMarketRate(parseFloat(newRate.toFixed(2)));
    }, MARKET_FLUCTUATION_INTERVAL);
  }

  function stopMining() {
    if (miningInterval) clearInterval(miningInterval);
    if (blockCheckInterval) clearInterval(blockCheckInterval);
    if (marketFluctuationInterval) clearInterval(marketFluctuationInterval);
    miningInterval = null;
    blockCheckInterval = null;
    marketFluctuationInterval = null;
  }

  // Buy a mining rig
  function buyRig(rigId, quantity = 1) {
    const username = Store.getCurrentUsername();
    if (!username) return { success: false, error: 'Not logged in.' };

    const user = Store.getUser(username);
    const rig = Store.getRigById(rigId);
    if (!rig) return { success: false, error: 'Rig not found.' };

    quantity = Math.floor(parseFloat(quantity));
    if (!quantity || quantity < 1) {
      return { success: false, error: 'Enter a valid quantity.' };
    }

    const totalPrice = rig.price * quantity;
    if (user.walletDC < totalPrice) {
      return { success: false, error: `Insufficient DC$. You need ${totalPrice.toFixed(2)} DC$ but only have ${user.walletDC.toFixed(2)} DC$.` };
    }

    const purchasedAt = Date.now();
    const userRigs = Array.from({ length: quantity }, () => ({
      id: Store.generateId(),
      rigId: rig.id,
      purchasedAt,
      active: true,
      targetCoinId: DEFAULT_TARGET_COIN,
      remainingLifeSeconds: DEFAULT_RIG_LIFE_SECONDS,
      maxLifeSeconds: DEFAULT_RIG_LIFE_SECONDS,
    }));

    const updatedRigs = [...(user.rigs || []), ...userRigs];
    Store.updateUser(username, {
      walletDC: user.walletDC - totalPrice,
      rigs: updatedRigs,
    });

    Store.addTransaction(username, {
      type: 'purchase',
      amount: totalPrice,
      currency: 'DC$',
      description: `${rig.emoji} Purchased ${quantity}x ${rig.name}`,
      rigId: rig.id,
      quantity,
    });

    return { success: true, rigs: userRigs, quantity, totalPrice };
  }

  // Sell DCC for DC$
  function sellDCC(amount) {
    const username = Store.getCurrentUsername();
    if (!username) return { success: false, error: 'Not logged in.' };

    const user = Store.getUser(username);
    if ((user.walletDCC || 0) < amount) {
      return { success: false, error: 'Insufficient DCC balance.' };
    }

    const rate = Store.getMarketRate();
    const dcEarned = amount * rate;

    Store.updateUser(username, {
      walletDCC: user.walletDCC - amount,
      walletDC: user.walletDC + dcEarned,
    });

    Store.addTransaction(username, {
      type: 'exchange',
      amount: dcEarned,
      currency: 'DC$',
      description: `💱 Sold ${amount.toFixed(4)} DCC at ${rate.toFixed(2)} DC$/DCC`,
      dccAmount: amount,
      rate,
    });

    return { success: true, dcEarned, rate };
  }

  // Toggle rig active/inactive
  function toggleRig(userRigId) {
    const username = Store.getCurrentUsername();
    if (!username) return false;

    const user = Store.getUser(username);
    const rigs = user.rigs.map(r => {
      if (r.id === userRigId) {
        const normalizedRig = normalizeUserRig(r);
        return { ...normalizedRig, active: normalizedRig.remainingLifeSeconds > 0 ? !normalizedRig.active : false };
      }
      return normalizeUserRig(r);
    });

    Store.updateUser(username, { rigs });
    return true;
  }

  function setRigTarget(userRigId, targetCoinId) {
    const username = Store.getCurrentUsername();
    if (!username) return false;

    const validTargets = [DEFAULT_TARGET_COIN, ...Store.getCoinMarket().map(coin => coin.id)];
    if (!validTargets.includes(targetCoinId)) targetCoinId = DEFAULT_TARGET_COIN;

    const user = Store.getUser(username);
    const rigs = (user.rigs || []).map(r => (
      r.id === userRigId
        ? { ...normalizeUserRig(r), targetCoinId }
        : normalizeUserRig(r)
    ));

    Store.updateUser(username, { rigs });
    return true;
  }

  function normalizeUserRig(userRig) {
    return {
      targetCoinId: DEFAULT_TARGET_COIN,
      remainingLifeSeconds: DEFAULT_RIG_LIFE_SECONDS,
      maxLifeSeconds: DEFAULT_RIG_LIFE_SECONDS,
      ...userRig,
    };
  }

  function applyRigWear(rigs, seconds) {
    return (rigs || []).map(rig => {
      const normalizedRig = normalizeUserRig(rig);
      if (!normalizedRig.active || normalizedRig.remainingLifeSeconds <= 0) {
        return { ...normalizedRig, active: false };
      }

      const remainingLifeSeconds = Math.max(0, normalizedRig.remainingLifeSeconds - seconds);
      return {
        ...normalizedRig,
        remainingLifeSeconds,
        active: remainingLifeSeconds > 0 ? normalizedRig.active : false,
      };
    });
  }

  function calculateRewardUpdates(user, stats, seconds) {
    const coinHoldings = { ...(user.coinHoldings || {}) };
    let walletDCC = user.walletDCC || 0;

    Object.entries(stats.rewardsByCoin || {}).forEach(([coinId, amountPerSecond]) => {
      const amount = amountPerSecond * seconds;
      if (coinId === DEFAULT_TARGET_COIN) {
        walletDCC += amount;
      } else {
        coinHoldings[coinId] = (coinHoldings[coinId] || 0) + amount;
      }
    });

    return { walletDCC, coinHoldings };
  }

  function formatLife(seconds) {
    const safeSeconds = Math.max(0, seconds || 0);
    const days = Math.floor(safeSeconds / 86400);
    const hours = Math.floor((safeSeconds % 86400) / 3600);
    const mins = Math.floor((safeSeconds % 3600) / 60);
    if (days > 0) return `${days}d ${hours}h`;
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  // Get user's mining stats
  function getUserStats() {
    const user = Store.getCurrentUser();
    if (!user) return null;

    const stats = calculateEarningsPerSecond(user.rigs || []);
    return {
      ...stats,
      walletDC: user.walletDC || 0,
      walletDCC: user.walletDCC || 0,
      totalMined: user.totalMined || 0,
      blocksFound: user.blocksFound || 0,
      rigCount: (user.rigs || []).length,
      activeRigCount: (user.rigs || []).filter(r => {
        const normalizedRig = normalizeUserRig(r);
        return normalizedRig.active && normalizedRig.remainingLifeSeconds > 0;
      }).length,
      marketRate: Store.getMarketRate(),
    };
  }

  return {
    calculateEarningsPerSecond,
    processOfflineEarnings,
    startMining,
    stopMining,
    buyRig,
    sellDCC,
    toggleRig,
    setRigTarget,
    normalizeUserRig,
    formatLife,
    getUserStats,
    REWARD_PER_HASH,
    DEFAULT_RIG_LIFE_SECONDS,
    DEFAULT_TARGET_COIN,
  };
})();
