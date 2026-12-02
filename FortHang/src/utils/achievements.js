import { ACHIEVEMENTS } from '../achievements/catalog';
import { getFortniteGgIconUrls } from '../battleBus/visuals';
import {
  defaultAchievementState,
  loadAchievementState,
  saveAchievementState,
} from './achievementStore';
import { countPlayableTracks } from '../audio/menuMusic';
import {
  addPoints,
  countOwnedSidekickKinds,
  countPermanentShopUpgrades,
  grantSidekickById,
  loadEconomy,
  setBoostBetSlots,
  grantTrailEvent,
  setDailyGuessBase,
  setStarBetSlots,
} from './economy';

const LEVEL_FIVE_XP = 1500;
const SKIN_LEVEL_KEY = 'fort-hang-skin-levels-v1';
export const MUSIC_REWARD_ICON = `${import.meta.env.BASE_URL}music-reward.png`;
export const PIRATE_TOKEN_ICON = `${import.meta.env.BASE_URL}pirate-token.png`;

let checking = false;

function countLevelFive() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SKIN_LEVEL_KEY));
    if (!parsed || typeof parsed !== 'object') return 0;
    return Object.values(parsed).filter((entry) => {
      const level = Number(entry?.level) || 0;
      const xp = Number(entry?.xp) || 0;
      return level >= 5 || xp >= LEVEL_FIVE_XP;
    }).length;
  } catch {
    return 0;
  }
}

function ensureState() {
  let state = loadAchievementState() || defaultAchievementState();
  if (!state.seeded) {
    state.seeded = true;
    state.weebucksEarned = Math.max(state.weebucksEarned, Math.max(0, Number(loadEconomy().points) || 0));
    state = saveAchievementState(state);
  }
  return state;
}

function measure(state, extra = {}) {
  if (Number.isFinite(extra.discoveredCount)) state.discoveredCount = extra.discoveredCount;
  if (Number.isFinite(extra.totalSkins)) state.totalSkins = extra.totalSkins;
  const shop = countPermanentShopUpgrades(loadEconomy());
  return {
    discovered: state.discoveredCount,
    totalSkins: state.totalSkins,
    levelFive: countLevelFive(),
    shopOwned: shop.owned,
    shopTotal: shop.total,
    sidekickKinds: countOwnedSidekickKinds(loadEconomy()),
    weebucks: state.weebucksEarned,
    trailRuns: state.trailRuns,
    bettingRuns: state.bettingRuns,
    bettingWins: state.bettingWins,
    botKills: state.botKills,
    playerKills: state.playerKills,
    sweatKills: state.sweatKills,
    musicTracks: countPlayableTracks(loadEconomy().ownedMusicIds),
    achievementCount: state.unlocked.length,
    flags: state.flags,
  };
}

function currentFor(achievement, stats) {
  if (achievement.kind === 'skins' || achievement.kind === 'skins-all') return stats.discovered;
  if (achievement.kind === 'trail-runs') return stats.trailRuns;
  if (achievement.kind === 'betting-runs') return stats.bettingRuns;
  if (achievement.kind === 'betting-wins') return stats.bettingWins;
  if (achievement.kind === 'bot-kills') return stats.botKills;
  if (achievement.kind === 'player-kills') return stats.playerKills;
  if (achievement.kind === 'sweat-kills') return stats.sweatKills;
  if (achievement.kind === 'levels') return stats.levelFive;
  if (achievement.kind === 'weebucks') return stats.weebucks;
  if (achievement.kind === 'shop' || achievement.kind === 'shop-all') return stats.shopOwned;
  if (achievement.kind === 'sidekicks') return stats.sidekickKinds;
  if (achievement.kind === 'music') return stats.musicTracks;
  if (achievement.kind === 'achievement-count') return stats.achievementCount;
  return stats.flags[achievement.flag] ? 1 : 0;
}

function targetFor(achievement, stats) {
  if (achievement.kind === 'skins-all') return stats.totalSkins;
  if (achievement.kind === 'shop-all') return stats.shopTotal;
  if (achievement.kind === 'flag') return null;
  return achievement.target;
}

function isMet(achievement, stats) {
  if (achievement.kind === 'flag') return !!stats.flags[achievement.flag];
  const target = targetFor(achievement, stats);
  if (!target) return false;
  return currentFor(achievement, stats) >= target;
}

function sidekickReward(sidekicks, name) {
  const target = name.trim().toLowerCase();
  const found = (sidekicks || []).find((sidekick) => sidekick.name.trim().toLowerCase() === target);
  return { id: found?.id || null, icon: found?.icon || null };
}

function applyReward(achievement, economy, sidekicks) {
  const reward = achievement.reward;
  let next = economy;
  let icon = null;
  if (reward.type === 'weebucks') next = addPoints(reward.amount, next);
  if (reward.type === 'sidekick') {
    const match = sidekickReward(sidekicks, reward.name);
    icon = match.icon;
    if (match.id) next = grantSidekickById(match.id, next);
  }
  if (reward.type === 'cap') next = setDailyGuessBase(reward.cap, next);
  if (reward.type === 'slots' && reward.slot === 'star') next = setStarBetSlots(reward.slots, next);
  if (reward.type === 'slots' && reward.slot === 'boost') next = setBoostBetSlots(reward.slots, next);
  if (reward.type === 'event' && reward.eventId) next = grantTrailEvent(reward.eventId, next);
  if (reward.eventId === 'pirateShopToken') icon = PIRATE_TOKEN_ICON;
  if (reward.item) icon = getFortniteGgIconUrls(reward.item)[0] || null;
  if (reward.type === 'music') icon = MUSIC_REWARD_ICON;
  return { economy: next, icon };
}

function grantUnlockedMusicTracks() {
  const state = ensureState();
  let granted = false;
  for (const achievement of ACHIEVEMENTS) {
    const trackId = achievement.reward?.type === 'music' ? achievement.reward.trackId : null;
    if (!trackId || !state.unlocked.includes(achievement.id)) continue;
    if (state.musicIds.includes(trackId)) continue;
    state.musicIds.push(trackId);
    granted = true;
  }
  if (granted) saveAchievementState(state);
  return granted;
}

function grantUnlockedSidekicks(economy, sidekicks) {
  if (!sidekicks?.length) return { economy, granted: false };
  const state = ensureState();
  let next = economy;
  let granted = false;
  for (const achievement of ACHIEVEMENTS) {
    if (achievement.reward?.type !== 'sidekick') continue;
    if (!state.unlocked.includes(achievement.id)) continue;
    const match = sidekickReward(sidekicks, achievement.reward.name);
    if (!match.id || (next.ownedSidekickIds || []).includes(match.id)) continue;
    next = grantSidekickById(match.id, next);
    granted = true;
  }
  return { economy: next, granted };
}

function popupPayload(achievement, icon) {
  return {
    id: achievement.id,
    name: achievement.name,
    rewardText: achievement.rewardText,
    headline: `Achievement unlocked - ${achievement.name} - ${achievement.rewardText}`,
    trackId: achievement.reward.trackId || null,
    icon,
  };
}

export function listAchievementProgress(extra = {}) {
  const state = ensureState();
  const stats = measure(state, extra);
  saveAchievementState(state);
  return ACHIEVEMENTS.map((achievement) => {
    const target = targetFor(achievement, stats);
    const current = currentFor(achievement, stats);
    return {
      ...achievement,
      unlocked: state.unlocked.includes(achievement.id),
      current,
      target,
      showBar: target != null && target > 1,
    };
  });
}

export function checkAchievements(extra = {}) {
  if (checking) return [];
  checking = true;
  try {
    const unlockedNow = [];
    let economy = loadEconomy();
    let guard = 0;
    while (guard < 12) {
      guard += 1;
      const state = ensureState();
      const stats = measure(state, extra);
      const pending = ACHIEVEMENTS.filter(
        (achievement) => !state.unlocked.includes(achievement.id) && isMet(achievement, stats),
      );
      if (!pending.length) {
        saveAchievementState(state);
        break;
      }
      for (const achievement of pending) {
        state.unlocked.push(achievement.id);
        if (achievement.reward.trackId && !state.musicIds.includes(achievement.reward.trackId)) {
          state.musicIds.push(achievement.reward.trackId);
        }
      }
      saveAchievementState(state);
      for (const achievement of pending) {
        const applied = applyReward(achievement, economy, extra.sidekicks);
        economy = applied.economy;
        unlockedNow.push(popupPayload(achievement, applied.icon));
      }
    }
    grantUnlockedMusicTracks();
    const repaired = grantUnlockedSidekicks(economy, extra.sidekicks);
    economy = repaired.economy;
    if (unlockedNow.length || repaired.granted) {
      window.dispatchEvent(
        new CustomEvent('forthang-achievements', {
          detail: { unlocked: unlockedNow, economy },
        }),
      );
    }
    return unlockedNow;
  } finally {
    checking = false;
  }
}

export function noteTrailResult(match, extra = {}) {
  const state = ensureState();
  state.trailRuns += 1;
  const party = match?.partyNames || [];
  const survivors = new Set(match?.survivors || []);
  if (match?.won) state.flags.trailWin = true;
  if (match?.won && party.length > 0 && party.every((name) => survivors.has(name))) {
    state.flags.trailFlawless = true;
  }
  if (match?.stats?.carExploded) state.flags.carExploded = true;
  if (match?.stats?.sweatWipe) state.flags.sweatWipe = true;
  if (match?.stats?.infinityBlade) state.flags.infinityBlade = true;
  if (match?.stats?.usedBuggyBomb) state.flags.usedBuggyBomb = true;
  state.botKills += Math.max(0, Math.floor(Number(match?.stats?.botKills) || 0));
  state.playerKills += Math.max(0, Math.floor(Number(match?.stats?.playerKills) || 0));
  state.sweatKills += Math.max(0, Math.floor(Number(match?.stats?.sweatKills) || 0));
  const matchKills = Math.max(
    0,
    Math.floor(Number(match?.stats?.matchKills) || 0) ||
      Math.floor(Number(match?.stats?.botKills) || 0) +
        Math.floor(Number(match?.stats?.playerKills) || 0) +
        Math.floor(Number(match?.stats?.sweatKills) || 0),
  );
  if (matchKills >= 20) state.flags.trailTwentyKills = true;
  saveAchievementState(state);
  return checkAchievements(extra);
}

export function noteBettingResult({
  rolls = [],
  completed = false,
  hardMode = false,
  championId = null,
  runnerUpId = null,
  fromLosers = false,
  betIds = new Set(),
} = {}, extra = {}) {
  const state = ensureState();
  for (const roll of rolls) {
    const slot = Number(roll?.winnerSlot);
    if (slot !== 0 && slot !== 1) continue;
    const winnerBest = Number(roll?.sides?.[slot]?.best);
    const loserBest = Number(roll?.sides?.[1 - slot]?.best);
    if (!Number.isFinite(winnerBest) || !Number.isFinite(loserBest)) continue;
    if (winnerBest - loserBest !== 1) continue;
    const winnerId = roll?.participants?.[slot];
    if (betIds.has(winnerId)) state.flags.betOnePoint = true;
  }
  if (completed) {
    state.bettingRuns += 1;
    if (championId && betIds.has(championId)) {
      state.flags.betWin = true;
      state.bettingWins += 1;
      if (hardMode) state.flags.betHardWin = true;
      if (fromLosers) state.flags.betFromLosers = true;
    }
    if (runnerUpId && betIds.has(runnerUpId)) state.flags.betSecond = true;
  }
  saveAchievementState(state);
  return checkAchievements(extra);
}
