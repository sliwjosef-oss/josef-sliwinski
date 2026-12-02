import { isAchievementSidekickName } from '../achievements/catalog';
import { addEarnedWeebucks } from './achievementStore';

const STORAGE_KEY = 'fort-hang-economy-v1';

export const DAILY_GUESS_BASE = 50;
/** One free hangman attempt is added this often, up to the cap. */
export const GUESS_REGEN_BASE_MINUTES = 30;
export const GUESS_REGEN_MS = GUESS_REGEN_BASE_MINUTES * 60 * 1000;
export const GUESS_PACKS = [
  { id: 'guess-5', amount: 5, cost: 100 },
  { id: 'guess-50', amount: 50, cost: 500 },
  { id: 'guess-125', amount: 125, cost: 1000 },
];
/** @deprecated use GUESS_PACKS[0] */
export const GUESS_PACK_COST = GUESS_PACKS[0].cost;
/** @deprecated use GUESS_PACKS[0] */
export const GUESS_PACK_AMOUNT = GUESS_PACKS[0].amount;

export const SIDEKICK_ROLLS = [
  { id: 'sidekick-1', count: 1, cost: 100 },
  { id: 'sidekick-3', count: 3, cost: 200 },
  { id: 'sidekick-5', count: 5, cost: 300 },
];
/** @deprecated use SIDEKICK_ROLLS[0] */
export const SIDEKICK_ROLL_COST = SIDEKICK_ROLLS[0].cost;

export const RARE_ROLL_CHANCE = 0.1;
export const ULTRA_RARE_ROLL_CHANCE = 0.01;

export const BET_WIN_POINTS = 4;
export const TOURNAMENT_WIN_POINTS = 60;
/** Extra weebucks on every match/tournament payout for super bet skins. */
export const SUPER_BET_ROUND_BONUS = 2;
export const TOP8_REWARD_TIER1 = 10;
export const TOP8_REWARD_TIER2 = 20;
export const TOP8_REWARD_TIER3 = 40;
export const TOP8_REWARD_TIER4 = 80;
export const TOP64_REWARD_TIER1 = 6;
export const TOP64_REWARD_TIER2 = 10;
export const TOP64_REWARD_TIER3 = 20;
export const TOP64_REWARD_TIER4 = 40;
export const TOURNAMENT_WIN_REWARD_TIER1 = 200;
export const TOURNAMENT_WIN_REWARD_TIER2 = 400;
export const TOURNAMENT_WIN_REWARD_TIER3 = 800;
export const CATALOG_COMPLETE_BONUS = 10000;
/** Weebucks granted once per guess-day (6:00 AM Central) when the player opens the game. */
export const DAILY_LOGIN_BONUS = 100;
export const BASE_DAILY_BET_RUNS = 3;
export const BASE_DAILY_TRAIL_RUNS = 3;
/** Shared shop ladder for Betting and Trail. Each step is bought in order. */
export const DAILY_RUN_STEPS = [
  { runs: 4, cost: 1000 },
  { runs: 5, cost: 1500 },
  { runs: 6, cost: 2000 },
  { runs: 7, cost: 3000 },
];
const PURCHASED_DAILY_RUN_COUNTS = new Set(DAILY_RUN_STEPS.map((step) => step.runs));
/** Previous betting free default before base dropped to 3. */
const LEGACY_DAILY_BET_RUNS_BASE = 5;
/** Previous max daily runs before the cap was lowered to 7. */
const LEGACY_DAILY_RUNS_TIER2 = 10;
const MAX_DAILY_RUNS = DAILY_RUN_STEPS[DAILY_RUN_STEPS.length - 1].runs;
export const TRAIL_SURVIVOR_PAYOUT = 100;
export const TRAIL_SURVIVOR_PAYOUT_TIER1 = 200;
export const TRAIL_SURVIVOR_PAYOUT_TIER2 = 400;
export const TRAIL_SURVIVOR_PAYOUT_TIER3 = 800;
export const TRAIL_FALLEN_PAYOUT = 50;
export const TRAIL_FALLEN_PAYOUT_TIER1 = 100;
export const TRAIL_FALLEN_PAYOUT_TIER2 = 200;
export const TRAIL_FALLEN_PAYOUT_TIER3 = 400;
/** Previous first payout upgrade, before survivor went to 200 and fallen to 100. */
const LEGACY_TRAIL_SURVIVOR_PAYOUT = 150;
const LEGACY_TRAIL_FALLEN_PAYOUT = 75;
export const TRAIL_SURVIVOR_XP = 200;
export const TRAIL_FALLEN_XP = 100;
export const BASE_STAR_BETS = 1;
export const STAR_BETS_TIER1 = 3;
export const STAR_BETS_TIER2 = 7;
/** Older cap, kept if a save still has 5 slots. */
const LEGACY_STAR_BETS_TIER2 = 5;
export const BASE_BOOST_BETS = 5;
export const BOOST_BETS_TIER1 = 10;
export const BOOST_BETS_TIER2 = 20;
/** @deprecated use getMaxStarBets(economy) */
export const MAX_STAR_BETS = STAR_BETS_TIER2;
/** @deprecated use getMaxBoostBets(economy) */
export const MAX_BOOST_BETS = BOOST_BETS_TIER2;
export const STAR_BET_BONUS_DICE = 2;
export const BOOST_BET_BONUS_DICE = 1;
/** Each shop step adds 1 die. Bought in order. */
export const BOOST_DICE_STEPS = [
  { dice: 2, cost: 500 },
  { dice: 3, cost: 1500 },
];
export const STAR_DICE_STEPS = [
  { dice: 3, cost: 1000 },
  { dice: 4, cost: 2000 },
];
/** Hard Mode: extra dice for every skin that is not a bet or super bet. */
export const HARD_FIELD_BONUS_DICE = 2;
/** Hard Mode: extra dice for rival bets. Replaces the field bonus. */
export const HARD_RIVAL_BONUS_DICE = 4;
/** Hard Mode: rival bets reroll anything under this. */
export const HARD_RIVAL_MIN_ROLL = 10;
export const HARD_MODE_PAYOUT_MULT = 2;
export const HARD_RIVAL_PAYOUT_MULT = 5;
export const MATCH_REROLLS_TIER1 = 1;
export const MATCH_REROLLS_TIER2 = 3;
export const MATCH_REROLLS_TIER3 = 5;

function dailyRunUnlocks(mode) {
  const betting = mode === 'bet';
  const prefix = betting ? 'betRunsTier' : 'trailRunsTier';
  const noun = betting ? 'Betting' : 'Trail';
  const base = betting ? BASE_DAILY_BET_RUNS : BASE_DAILY_TRAIL_RUNS;
  return Object.fromEntries(
    DAILY_RUN_STEPS.map((step, index) => {
      const id = `${prefix}${index + 1}`;
      const from = index === 0 ? base : DAILY_RUN_STEPS[index - 1].runs;
      const entry = {
        id,
        cost: step.cost,
        label: `${noun} runs → ${step.runs}`,
        blurb: `Increase ${noun} runs from ${from} to ${step.runs}.`,
      };
      if (index > 0) entry.requires = `${prefix}${index}`;
      if (betting) entry.runs = step.runs;
      else {
        entry.kind = 'dailyTrailRuns';
        entry.value = step.runs;
      }
      return [id, entry];
    }),
  );
}

function purchasedDailyRuns(raw, base) {
  const runs = Number(raw);
  return PURCHASED_DAILY_RUN_COUNTS.has(runs) ? runs : base;
}

function diceBonusUnlocks(kind) {
  const superBet = kind === 'star';
  const steps = superBet ? STAR_DICE_STEPS : BOOST_DICE_STEPS;
  const prefix = superBet ? 'starDiceTier' : 'boostDiceTier';
  const noun = superBet ? 'Super bets' : 'Bets';
  const base = superBet ? STAR_BET_BONUS_DICE : BOOST_BET_BONUS_DICE;
  const who = superBet ? 'Super bet skins' : 'Bet skins';
  return Object.fromEntries(
    steps.map((step, index) => {
      const id = `${prefix}${index + 1}`;
      const from = index === 0 ? base : steps[index - 1].dice;
      const entry = {
        id,
        cost: step.cost,
        dice: step.dice,
        diceKind: kind,
        label: `${noun} +1 dice`,
        blurb: `${who} grant +${step.dice} dice instead of +${from}.`,
      };
      if (index > 0) entry.requires = `${prefix}${index}`;
      return [id, entry];
    }),
  );
}

function normalizeStarDiceBonus(unlocks) {
  const raw = Number(unlocks?.starDiceBonus);
  if (!unlocks?.starDiceReducedV1) {
    const legacy = unlocks?.starDicePlus ? 5 : [3, 4, 5].includes(raw) ? raw : 3;
    return legacy - 1;
  }
  if (STAR_DICE_STEPS.some((step) => step.dice === raw)) return raw;
  return STAR_BET_BONUS_DICE;
}

function normalizeBoostDiceBonus(unlocks) {
  const raw = Number(unlocks?.boostDiceBonus);
  if (BOOST_DICE_STEPS.some((step) => step.dice === raw)) return raw;
  if (unlocks?.boostDicePlus) return BOOST_DICE_STEPS[BOOST_DICE_STEPS.length - 1].dice;
  return BOOST_BET_BONUS_DICE;
}

export const SHOP_UNLOCKS = {
  simulateAll: {
    id: 'simulateAll',
    cost: 5000,
    label: 'Unlock Simulate all',
    blurb: 'Unlock the Simulate all button in Betting. Appears after every other betting upgrade is owned.',
  },
  top8Tier1: {
    id: 'top8Tier1',
    cost: 100,
    reward: TOP8_REWARD_TIER1,
    label: `Top 8 wins → ${TOP8_REWARD_TIER1} weebucks`,
    blurb: `Raise Top 8 bet wins from ${BET_WIN_POINTS} to ${TOP8_REWARD_TIER1} weebucks.`,
  },
  top8Tier2: {
    id: 'top8Tier2',
    cost: 500,
    reward: TOP8_REWARD_TIER2,
    label: `Top 8 wins → ${TOP8_REWARD_TIER2} weebucks`,
    blurb: `Raise Top 8 bet wins from ${TOP8_REWARD_TIER1} to ${TOP8_REWARD_TIER2} weebucks.`,
    requires: 'top8Tier1',
  },
  top8Tier3: {
    id: 'top8Tier3',
    cost: 1000,
    reward: TOP8_REWARD_TIER3,
    label: `Top 8 wins → ${TOP8_REWARD_TIER3} weebucks`,
    blurb: `Raise Top 8 bet wins from ${TOP8_REWARD_TIER2} to ${TOP8_REWARD_TIER3} weebucks.`,
    requires: 'top8Tier2',
  },
  top8Tier4: {
    id: 'top8Tier4',
    cost: 3000,
    reward: TOP8_REWARD_TIER4,
    label: `Top 8 wins → ${TOP8_REWARD_TIER4} weebucks`,
    blurb: `Raise Top 8 bet wins from ${TOP8_REWARD_TIER3} to ${TOP8_REWARD_TIER4} weebucks.`,
    requires: 'top8Tier3',
  },
  top64Tier1: {
    id: 'top64Tier1',
    cost: 200,
    reward: TOP64_REWARD_TIER1,
    label: `Top 64 wins → ${TOP64_REWARD_TIER1} weebucks`,
    blurb: `Raise Top 64 bet wins from ${BET_WIN_POINTS} to ${TOP64_REWARD_TIER1} weebucks.`,
  },
  top64Tier2: {
    id: 'top64Tier2',
    cost: 1000,
    reward: TOP64_REWARD_TIER2,
    label: `Top 64 wins → ${TOP64_REWARD_TIER2} weebucks`,
    blurb: `Raise Top 64 bet wins from ${TOP64_REWARD_TIER1} to ${TOP64_REWARD_TIER2} weebucks.`,
    requires: 'top64Tier1',
  },
  top64Tier3: {
    id: 'top64Tier3',
    cost: 1500,
    reward: TOP64_REWARD_TIER3,
    label: `Top 64 wins → ${TOP64_REWARD_TIER3} weebucks`,
    blurb: `Raise Top 64 bet wins from ${TOP64_REWARD_TIER2} to ${TOP64_REWARD_TIER3} weebucks.`,
    requires: 'top64Tier2',
  },
  top64Tier4: {
    id: 'top64Tier4',
    cost: 3500,
    reward: TOP64_REWARD_TIER4,
    label: `Top 64 wins → ${TOP64_REWARD_TIER4} weebucks`,
    blurb: `Raise Top 64 bet wins from ${TOP64_REWARD_TIER3} to ${TOP64_REWARD_TIER4} weebucks.`,
    requires: 'top64Tier3',
  },
  tournamentWinTier1: {
    id: 'tournamentWinTier1',
    cost: 1000,
    reward: TOURNAMENT_WIN_REWARD_TIER1,
    label: `Tournament win → ${TOURNAMENT_WIN_REWARD_TIER1} weebucks`,
    blurb: `Raise the tournament-win payout from ${TOURNAMENT_WIN_POINTS} to ${TOURNAMENT_WIN_REWARD_TIER1} weebucks.`,
  },
  tournamentWinTier2: {
    id: 'tournamentWinTier2',
    cost: 2500,
    reward: TOURNAMENT_WIN_REWARD_TIER2,
    label: `Tournament win → ${TOURNAMENT_WIN_REWARD_TIER2} weebucks`,
    blurb: `Raise the tournament-win payout to ${TOURNAMENT_WIN_REWARD_TIER2} weebucks.`,
    requires: 'tournamentWinTier1',
  },
  tournamentWinTier3: {
    id: 'tournamentWinTier3',
    cost: 4000,
    reward: TOURNAMENT_WIN_REWARD_TIER3,
    label: `Tournament win → ${TOURNAMENT_WIN_REWARD_TIER3} weebucks`,
    blurb: `Raise the tournament-win payout from ${TOURNAMENT_WIN_REWARD_TIER2} to ${TOURNAMENT_WIN_REWARD_TIER3} weebucks.`,
    requires: 'tournamentWinTier2',
  },
  ...diceBonusUnlocks('boost'),
  ...diceBonusUnlocks('star'),
  randomSelect: {
    id: 'randomSelect',
    cost: 1000,
    label: 'Unlock Select random',
    blurb: 'Auto-pick super bet and bet skins at random from available skins.',
  },
  ...dailyRunUnlocks('bet'),
  superBetExtraLife: {
    id: 'superBetExtraLife',
    cost: 5000,
    label: 'Super bet extra life',
    blurb: 'Once per run, each super bet’s first loss becomes a win instead.',
  },
  betSeeding: {
    id: 'betSeeding',
    cost: 1000,
    label: 'Seed bet skins',
    blurb: 'Super bets take the top seeds; bet skins are seeded right below them.',
  },
  diceRollTier1: {
    id: 'diceRollTier1',
    cost: 500,
    label: 'Dice roller → 1 second',
    blurb: 'Dice rolls take 1 second instead of 2.',
  },
  diceRollTier2: {
    id: 'diceRollTier2',
    cost: 1000,
    label: 'Dice roller → 0.5 seconds',
    blurb: 'Dice rolls take 0.5 seconds instead of 1.',
    requires: 'diceRollTier1',
  },
  rerollMatchTier1: {
    id: 'rerollMatchTier1',
    cost: 500,
    label: 'Reroll match → 1',
    blurb: 'Adds a Reroll match button under Finish. 1 reroll per tournament.',
  },
  rerollMatchTier2: {
    id: 'rerollMatchTier2',
    cost: 1000,
    label: 'Reroll match → 3',
    blurb: 'Raise match rerolls from 1 to 3 per tournament.',
    requires: 'rerollMatchTier1',
  },
  rerollMatchTier3: {
    id: 'rerollMatchTier3',
    cost: 2000,
    label: 'Reroll match → 5',
    blurb: 'Raise match rerolls from 3 to 5 per tournament.',
    requires: 'rerollMatchTier2',
  },
};

/** Battle Bus Trail boss-drop unlocks (buying adds them to the boss loot pool). */
export const TRAIL_SHOP_UNLOCKS = {
  trailBending: {
    id: 'trailBending',
    cost: 800,
    items: ['Firebending', 'Waterbending', 'Earthbending', 'Airbending'],
    label: 'Unlock Bending',
    blurb: 'Bosses can drop Fire, Water, Earth, and Airbending.',
  },
  trailLightsaber: {
    id: 'trailLightsaber',
    cost: 800,
    items: ['Sith Apprentice Lightsaber', 'Jedi Apprentice Lightsaber'],
    label: 'Unlock Lightsabers',
    blurb: 'Bosses can drop Sith and Jedi Apprentice Lightsabers.',
  },
  trailInfinity: {
    id: 'trailInfinity',
    cost: 1200,
    items: ['Infinity Blade'],
    label: 'Unlock Infinity Blade',
    blurb: 'Adds the Infinity Blade to the boss loot pool.',
  },
  trailKamehameha: {
    id: 'trailKamehameha',
    cost: 800,
    items: ['Kamehameha'],
    label: 'Unlock Kamehameha',
    blurb: 'Bosses can drop Kamehameha.',
  },
  trailGoldfish: {
    id: 'trailGoldfish',
    cost: 1000,
    items: ['Mythic Goldfish'],
    label: 'Unlock Mythic Goldfish',
    blurb: 'Bosses can drop the Mythic Goldfish.',
  },
  trailStormResist10: {
    id: 'trailStormResist10',
    cost: 1000,
    kind: 'stormResist',
    value: 0.1,
    label: 'Storm damage −10%',
    blurb: 'Take 10% less Storm damage on Battle Bus Trail runs.',
  },
  trailStormResist20: {
    id: 'trailStormResist20',
    cost: 2000,
    kind: 'stormResist',
    value: 0.2,
    requires: 'trailStormResist10',
    label: 'Storm damage −20%',
    blurb: 'Take 20% less Storm damage on Battle Bus Trail runs.',
  },
  trailFightResist10: {
    id: 'trailFightResist10',
    cost: 2000,
    kind: 'fightResist',
    value: 0.1,
    label: 'Fight damage −10%',
    blurb: 'Take 10% less damage from enemy fights on Battle Bus Trail.',
  },
  trailFightResist20: {
    id: 'trailFightResist20',
    cost: 4000,
    kind: 'fightResist',
    value: 0.2,
    requires: 'trailFightResist10',
    label: 'Fight damage −20%',
    blurb: 'Take 20% less damage from enemy fights on Battle Bus Trail.',
  },
  ...dailyRunUnlocks('trail'),
  trailForFun: {
    id: 'trailForFun',
    cost: 5000,
    kind: 'forFun',
    label: 'Unlock For Fun mode',
    blurb:
      'Unlock the For Fun button on Battle Bus Trail. For Fun runs skip locks, daily run limits, weebucks, and skin XP.',
  },
  trailSurvivorPayoutTier1: {
    id: 'trailSurvivorPayoutTier1',
    cost: 500,
    kind: 'survivorPayout',
    value: TRAIL_SURVIVOR_PAYOUT_TIER1,
    label: `Survivor payout → ${TRAIL_SURVIVOR_PAYOUT_TIER1}`,
    blurb: `Surviving squad members pay ${TRAIL_SURVIVOR_PAYOUT_TIER1} weebucks instead of ${TRAIL_SURVIVOR_PAYOUT}.`,
  },
  trailSurvivorPayoutTier2: {
    id: 'trailSurvivorPayoutTier2',
    cost: 1000,
    kind: 'survivorPayout',
    value: TRAIL_SURVIVOR_PAYOUT_TIER2,
    requires: 'trailSurvivorPayoutTier1',
    label: `Survivor payout → ${TRAIL_SURVIVOR_PAYOUT_TIER2}`,
    blurb: `Surviving squad members pay ${TRAIL_SURVIVOR_PAYOUT_TIER2} weebucks instead of ${TRAIL_SURVIVOR_PAYOUT_TIER1}.`,
  },
  trailSurvivorPayoutTier3: {
    id: 'trailSurvivorPayoutTier3',
    cost: 3000,
    kind: 'survivorPayout',
    value: TRAIL_SURVIVOR_PAYOUT_TIER3,
    requires: 'trailSurvivorPayoutTier2',
    label: `Survivor payout → ${TRAIL_SURVIVOR_PAYOUT_TIER3}`,
    blurb: `Surviving squad members pay ${TRAIL_SURVIVOR_PAYOUT_TIER3} weebucks instead of ${TRAIL_SURVIVOR_PAYOUT_TIER2}.`,
  },
  trailFallenPayoutTier1: {
    id: 'trailFallenPayoutTier1',
    cost: 500,
    kind: 'fallenPayout',
    value: TRAIL_FALLEN_PAYOUT_TIER1,
    label: `Fallen payout → ${TRAIL_FALLEN_PAYOUT_TIER1}`,
    blurb: `Fallen squad members pay ${TRAIL_FALLEN_PAYOUT_TIER1} weebucks instead of ${TRAIL_FALLEN_PAYOUT}.`,
  },
  trailFallenPayoutTier2: {
    id: 'trailFallenPayoutTier2',
    cost: 1000,
    kind: 'fallenPayout',
    value: TRAIL_FALLEN_PAYOUT_TIER2,
    requires: 'trailFallenPayoutTier1',
    label: `Fallen payout → ${TRAIL_FALLEN_PAYOUT_TIER2}`,
    blurb: `Fallen squad members pay ${TRAIL_FALLEN_PAYOUT_TIER2} weebucks instead of ${TRAIL_FALLEN_PAYOUT_TIER1}.`,
  },
  trailFallenPayoutTier3: {
    id: 'trailFallenPayoutTier3',
    cost: 3000,
    kind: 'fallenPayout',
    value: TRAIL_FALLEN_PAYOUT_TIER3,
    requires: 'trailFallenPayoutTier2',
    label: `Fallen payout → ${TRAIL_FALLEN_PAYOUT_TIER3}`,
    blurb: `Fallen squad members pay ${TRAIL_FALLEN_PAYOUT_TIER3} weebucks instead of ${TRAIL_FALLEN_PAYOUT_TIER2}.`,
  },
  trailLegendarySupplyDrop: {
    id: 'trailLegendarySupplyDrop',
    cost: 1000,
    kind: 'trailEvent',
    eventId: 'legendarySupplyDrop',
    label: 'Legendary Supply Drop',
    blurb: 'Rare Trail event: loot two Mythic boss-pool items. You can get ambushed while looting.',
  },
  trailVendingMachine: {
    id: 'trailVendingMachine',
    cost: 1000,
    kind: 'trailEvent',
    eventId: 'vendingMachine',
    label: 'Vending Machine',
    blurb: 'Can appear when you Rest. Trade one inventory item for Epic, Legendary, or Mythic loot.',
  },
  trailFloatingIsland: {
    id: 'trailFloatingIsland',
    cost: 1000,
    kind: 'trailEvent',
    eventId: 'floatingIsland',
    label: 'Floating Island',
    blurb: 'Random Trail event: climb for two Mythic boss-pool items — Sweats might be waiting up there.',
  },
  trailFishingSpot: {
    id: 'trailFishingSpot',
    cost: 1000,
    kind: 'trailEvent',
    eventId: 'fishingSpot',
    label: 'Fishing Spot',
    blurb:
      'Random Trail event: keep fishing as long as you want while the Storm closes. Catch commons through Mythics — or nothing.',
  },
  trailSlurpBarrel: {
    id: 'trailSlurpBarrel',
    cost: 1000,
    kind: 'trailEvent',
    eventId: 'slurpBarrel',
    label: 'Slurp Barrel',
    blurb: 'Rare find when you Rest and search for heals. Heals the whole squad to full health.',
  },
};

export const TRAIL_SHOP_ORDER = [
  'trailRunsTier1',
  'trailRunsTier2',
  'trailRunsTier3',
  'trailRunsTier4',
  'trailForFun',
  'trailSurvivorPayoutTier1',
  'trailFallenPayoutTier1',
  'trailSurvivorPayoutTier2',
  'trailFallenPayoutTier2',
  'trailSurvivorPayoutTier3',
  'trailFallenPayoutTier3',
  'trailStormResist10',
  'trailStormResist20',
  'trailFightResist10',
  'trailFightResist20',
  'trailBending',
  'trailLightsaber',
  'trailInfinity',
  'trailKamehameha',
  'trailGoldfish',
  'trailLegendarySupplyDrop',
  'trailVendingMachine',
  'trailFloatingIsland',
  'trailFishingSpot',
  'trailSlurpBarrel',
];

/** Hangman attempt timer. Default is 30 minutes. Each upgrade drops it by 1 minute, in order. */
export const GUESS_TIMER_TIERS = [
  { minutes: 29, cost: 500 },
  { minutes: 28, cost: 600 },
  { minutes: 27, cost: 700 },
  { minutes: 26, cost: 800 },
  { minutes: 25, cost: 1000 },
  { minutes: 24, cost: 1200 },
  { minutes: 23, cost: 1400 },
  { minutes: 22, cost: 1600 },
  { minutes: 21, cost: 1800 },
  { minutes: 20, cost: 2000 },
  { minutes: 19, cost: 2500 },
  { minutes: 18, cost: 3000 },
  { minutes: 17, cost: 3500 },
  { minutes: 16, cost: 4000 },
  { minutes: 15, cost: 5000 },
  { minutes: 14, cost: 6000 },
  { minutes: 13, cost: 7000 },
  { minutes: 12, cost: 8000 },
  { minutes: 11, cost: 9000 },
  { minutes: 10, cost: 10000 },
];

export const FORTHANG_SHOP_UNLOCKS = Object.fromEntries(
  GUESS_TIMER_TIERS.map((tier, index) => {
    const id = `guessTimer${tier.minutes}`;
    const previous = GUESS_TIMER_TIERS[index - 1];
    return [
      id,
      {
        id,
        cost: tier.cost,
        minutes: tier.minutes,
        kind: 'guessTimer',
        requires: previous ? `guessTimer${previous.minutes}` : null,
        label: `${tier.minutes} minute timer`,
        blurb: `Hangman attempts refill every ${tier.minutes} minutes instead of ${
          previous ? previous.minutes : GUESS_REGEN_BASE_MINUTES
        }.`,
      },
    ];
  }),
);

export const FORTHANG_SHOP_ORDER = GUESS_TIMER_TIERS.map((tier) => `guessTimer${tier.minutes}`);

function defaultUnlocks() {
  return {
    simulateAll: false,
    top8Reward: 0,
    top64Reward: 0,
    tournamentWinReward: 0,
    starSlots: BASE_STAR_BETS,
    boostSlots: BASE_BOOST_BETS,
    starDiceBonus: STAR_BET_BONUS_DICE,
    boostDiceBonus: BOOST_BET_BONUS_DICE,
    randomSelect: false,
    catalogCompleteBonusPaid: false,
    dailyBetRuns: BASE_DAILY_BET_RUNS,
    superBetExtraLife: false,
    betSeeding: false,
    diceRollMs: 2000,
    matchRerolls: 0,
    trailBossItems: [],
    trailEvents: [],
    trailStormResist: 0,
    trailFightResist: 0,
    dailyTrailRuns: BASE_DAILY_TRAIL_RUNS,
    trailSurvivorPayout: TRAIL_SURVIVOR_PAYOUT,
    trailFallenPayout: TRAIL_FALLEN_PAYOUT,
    trailForFun: false,
    runsCapsMigratedV2: true,
    bettingPayoutsDoubledV1: true,
    starDiceReducedV1: true,
    guessRegenMinutes: GUESS_REGEN_BASE_MINUTES,
  };
}

function migrateBettingPayoutRewards(unlocks) {
  const top8Map = { 5: TOP8_REWARD_TIER1, 10: TOP8_REWARD_TIER2, 20: TOP8_REWARD_TIER3 };
  const top64Map = { 3: TOP64_REWARD_TIER1, 5: TOP64_REWARD_TIER2, 10: TOP64_REWARD_TIER3 };
  const tournamentMap = {
    100: TOURNAMENT_WIN_REWARD_TIER1,
    200: TOURNAMENT_WIN_REWARD_TIER2,
  };
  return {
    top8Reward: top8Map[unlocks.top8Reward] || 0,
    top64Reward: top64Map[unlocks.top64Reward] || 0,
    tournamentWinReward: tournamentMap[unlocks.tournamentWinReward] || 0,
  };
}

function migrateLegacyDailyRuns(unlocks) {
  const rawBet = Number(unlocks.dailyBetRuns);
  // Old free default was 5; old purchased tiers were 7 then 10.
  let dailyBetRuns = BASE_DAILY_BET_RUNS;
  if (rawBet >= LEGACY_DAILY_RUNS_TIER2 || rawBet === MAX_DAILY_RUNS) {
    dailyBetRuns = MAX_DAILY_RUNS;
  } else if (rawBet === LEGACY_DAILY_BET_RUNS_BASE) {
    dailyBetRuns = BASE_DAILY_BET_RUNS;
  }

  const rawTrail = Number(unlocks.dailyTrailRuns);
  let dailyTrailRuns = BASE_DAILY_TRAIL_RUNS;
  if (rawTrail >= LEGACY_DAILY_RUNS_TIER2 || rawTrail === MAX_DAILY_RUNS) {
    dailyTrailRuns = MAX_DAILY_RUNS;
  } else if (rawTrail === 5) {
    dailyTrailRuns = 5;
  }

  return { dailyBetRuns, dailyTrailRuns };
}

function normalizeTrailPayout(raw, base, steps, legacy) {
  const value = Number(raw);
  if (steps.includes(value)) return value;
  if (value === legacy) return steps[0];
  return base;
}

function normalizeUnlocks(unlocks) {
  const base = defaultUnlocks();
  if (!unlocks || typeof unlocks !== 'object') return base;
  const rawStarSlots = Number(unlocks.starSlots) || 0;
  const starSlots =
    rawStarSlots >= STAR_BETS_TIER2
      ? STAR_BETS_TIER2
      : rawStarSlots === LEGACY_STAR_BETS_TIER2
        ? LEGACY_STAR_BETS_TIER2
        : rawStarSlots >= STAR_BETS_TIER1
          ? STAR_BETS_TIER1
          : BASE_STAR_BETS;
  const rawBoostSlots = Number(unlocks.boostSlots) || 0;
  const boostSlots =
    rawBoostSlots >= BOOST_BETS_TIER2
      ? BOOST_BETS_TIER2
      : rawBoostSlots >= BOOST_BETS_TIER1
        ? BOOST_BETS_TIER1
        : BASE_BOOST_BETS;

  let dailyBetRuns;
  let dailyTrailRuns;
  let runsCapsMigratedV2 = !!unlocks.runsCapsMigratedV2;
  if (!runsCapsMigratedV2) {
    ({ dailyBetRuns, dailyTrailRuns } = migrateLegacyDailyRuns(unlocks));
    runsCapsMigratedV2 = true;
  } else {
    dailyBetRuns = purchasedDailyRuns(unlocks.dailyBetRuns, BASE_DAILY_BET_RUNS);
    dailyTrailRuns = purchasedDailyRuns(unlocks.dailyTrailRuns, BASE_DAILY_TRAIL_RUNS);
  }

  let top8Reward;
  let top64Reward;
  let tournamentWinReward;
  let bettingPayoutsDoubledV1 = !!unlocks.bettingPayoutsDoubledV1;
  if (!bettingPayoutsDoubledV1) {
    ({ top8Reward, top64Reward, tournamentWinReward } = migrateBettingPayoutRewards(unlocks));
    bettingPayoutsDoubledV1 = true;
  } else {
    top8Reward = [TOP8_REWARD_TIER1, TOP8_REWARD_TIER2, TOP8_REWARD_TIER3, TOP8_REWARD_TIER4].includes(
      unlocks.top8Reward,
    )
      ? unlocks.top8Reward
      : 0;
    top64Reward = [
      TOP64_REWARD_TIER1,
      TOP64_REWARD_TIER2,
      TOP64_REWARD_TIER3,
      TOP64_REWARD_TIER4,
    ].includes(unlocks.top64Reward)
      ? unlocks.top64Reward
      : 0;
    tournamentWinReward = [
      TOURNAMENT_WIN_REWARD_TIER1,
      TOURNAMENT_WIN_REWARD_TIER2,
      TOURNAMENT_WIN_REWARD_TIER3,
    ].includes(unlocks.tournamentWinReward)
      ? unlocks.tournamentWinReward
      : 0;
  }

  return {
    simulateAll: !!unlocks.simulateAll,
    top8Reward,
    top64Reward,
    tournamentWinReward,
    starSlots,
    boostSlots,
    starDiceBonus: normalizeStarDiceBonus(unlocks),
    boostDiceBonus: normalizeBoostDiceBonus(unlocks),
    randomSelect: !!unlocks.randomSelect,
    catalogCompleteBonusPaid: !!unlocks.catalogCompleteBonusPaid,
    dailyBetRuns,
    superBetExtraLife: !!unlocks.superBetExtraLife,
    betSeeding: !!unlocks.betSeeding,
    diceRollMs: unlocks.diceRollMs === 500 || unlocks.diceRollMs === 1000 ? unlocks.diceRollMs : 2000,
    matchRerolls: [MATCH_REROLLS_TIER1, MATCH_REROLLS_TIER2, MATCH_REROLLS_TIER3].includes(
      unlocks.matchRerolls,
    )
      ? unlocks.matchRerolls
      : 0,
    trailBossItems: Array.isArray(unlocks.trailBossItems)
      ? unlocks.trailBossItems.filter((name) => typeof name === 'string')
      : [],
    trailEvents: Array.isArray(unlocks.trailEvents)
      ? unlocks.trailEvents.filter((name) => typeof name === 'string')
      : [],
    trailStormResist:
      unlocks.trailStormResist === 0.2 || unlocks.trailStormResist === 0.1
        ? unlocks.trailStormResist
        : 0,
    trailFightResist:
      unlocks.trailFightResist === 0.2 || unlocks.trailFightResist === 0.1
        ? unlocks.trailFightResist
        : 0,
    dailyTrailRuns,
    trailSurvivorPayout: normalizeTrailPayout(
      unlocks.trailSurvivorPayout,
      TRAIL_SURVIVOR_PAYOUT,
      [TRAIL_SURVIVOR_PAYOUT_TIER1, TRAIL_SURVIVOR_PAYOUT_TIER2, TRAIL_SURVIVOR_PAYOUT_TIER3],
      LEGACY_TRAIL_SURVIVOR_PAYOUT,
    ),
    trailFallenPayout: normalizeTrailPayout(
      unlocks.trailFallenPayout,
      TRAIL_FALLEN_PAYOUT,
      [TRAIL_FALLEN_PAYOUT_TIER1, TRAIL_FALLEN_PAYOUT_TIER2, TRAIL_FALLEN_PAYOUT_TIER3],
      LEGACY_TRAIL_FALLEN_PAYOUT,
    ),
    trailForFun: !!unlocks.trailForFun,
    runsCapsMigratedV2,
    bettingPayoutsDoubledV1,
    starDiceReducedV1: true,
    dailyGuessBase: [60, 70, 80].includes(unlocks.dailyGuessBase) ? unlocks.dailyGuessBase : DAILY_GUESS_BASE,
    guessRegenMinutes:
      Number.isInteger(Number(unlocks.guessRegenMinutes)) &&
      Number(unlocks.guessRegenMinutes) >= 10 &&
      Number(unlocks.guessRegenMinutes) <= GUESS_REGEN_BASE_MINUTES
        ? Number(unlocks.guessRegenMinutes)
        : GUESS_REGEN_BASE_MINUTES,
  };
}

/** Collab / rare sidekicks (10% roll tier). */
export const RARE_SIDEKICK_NAMES = new Set([
  'Tony Tony Chopper',
  'The Knight',
  'Morgana (P5R)',
  'PAC-MAN',
  'Rush (Mega Man)',
  'Super Meat Boy',
  'Tails',
  'Patrick Star',
  'Ace the Bat-Hound',
  'BDX Droid',
  'Aisha',
  'Dart Monkey',
  'Groot',
  'Towelie',
  'Itchy',
  'Rigby',
  'Peppermint Butler',
  'Toy Story Alien',
  'Dante',
  'Snowball',
  'Mr. PB',
  'Puss in Boots',
]);

/** Ultra rare sidekicks (1% roll tier). */
export const ULTRA_RARE_SIDEKICK_NAMES = new Set([
  'SpongeBob SquarePants',
  'Spyro the Dragon',
  'Krypto',
  'PAC-MAN',
  'The Knight',
]);

export function getSidekickRarity(sidekick) {
  if (!sidekick) return 'common';
  if (ULTRA_RARE_SIDEKICK_NAMES.has(sidekick.name)) return 'ultra';
  if (RARE_SIDEKICK_NAMES.has(sidekick.name)) return 'rare';
  return 'common';
}

/** Outfit-shaped entry so a sidekick can share a bracket or a bot slot with skins. */
export function sidekickAsEntrant(sidekick) {
  const rarity = getSidekickRarity(sidekick);
  return {
    id: sidekick.id,
    name: sidekick.name,
    icon: sidekick.icon,
    number: sidekick.number,
    sidekick: true,
    sidekickRarity: rarity,
  };
}

const CST = 'America/Chicago';

export const MUSIC_TRACK_COST = 500;

/** Lobby songs sold in the Shop. Free songs stay available without a purchase. */
export const MUSIC_SHOP_IDS = [
  'season-ends-tonight',
  'under-broken-skin',
  'heartbeat-in-the-arcade',
  'crates-and-the-stoop',
  'one-more-drop',
  'fists-clenched-high',
  'gilded-iron-hymn',
  'thunder-on-the-high-plateau',
  'before-the-map-gets-old',
  'too-free-to-belong',
  'when-the-sky-cracks',
  'flat-tires-and-final-circles',
  'welcome-home-flakey',
  'where-the-seven-fell',
  'order-control-discipline',
  'where-sovereign-skies-collide',
];

/** Songs that used to be sold, kept if already purchased, now earned from achievements. */
const LEGACY_OWNED_MUSIC_IDS = [
  'a-blade-of-frozen-fire',
  'perfect-despair',
  'seamuss-forbidden-fork',
  'panic-on-the-dance-floor',
];

function read() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!parsed || typeof parsed !== 'object') return defaultEconomy();
    const unlocks = normalizeUnlocks(parsed.unlocks);
    return {
      points: Math.max(0, Number(parsed.points) || 0),
    ownedSidekickIds: Array.isArray(parsed.ownedSidekickIds)
      ? parsed.ownedSidekickIds.filter((id) => typeof id === 'string')
      : [],
    ownedMusicIds: Array.isArray(parsed.ownedMusicIds)
      ? parsed.ownedMusicIds
          .map((id) => (id === 'between-the-rows' ? 'season-ends-tonight' : id))
          .filter(
            (id) =>
              typeof id === 'string' &&
              (MUSIC_SHOP_IDS.includes(id) || LEGACY_OWNED_MUSIC_IDS.includes(id)),
          )
      : [],
    ownedLoadingScreenIds: Array.isArray(parsed.ownedLoadingScreenIds)
      ? parsed.ownedLoadingScreenIds.filter((id) => typeof id === 'string')
      : [],
      daily: normalizeDaily(parsed.daily, unlocks.dailyGuessBase, Date.now(), regenMsFor(unlocks)),
      dailyBetRuns: normalizeDailyBetRuns(parsed.dailyBetRuns),
      dailyTrailRuns: normalizeDailyTrailRuns(parsed.dailyTrailRuns),
      dailyLogin: normalizeDailyLogin(parsed.dailyLogin),
      dailyTrailSidekicks: normalizeDailyTrailSidekicks(parsed.dailyTrailSidekicks),
      weeklyBets: normalizeWeekly(parsed.weeklyBets),
      weeklyTrail: normalizeWeeklyTrail(parsed.weeklyTrail),
      unlocks,
    };
  } catch {
    return defaultEconomy();
  }
}

function write(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  return state;
}

function defaultEconomy() {
  return {
    points: 0,
    ownedSidekickIds: [],
    ownedMusicIds: [],
    ownedLoadingScreenIds: [],
    daily: { stock: DAILY_GUESS_BASE, updatedAt: Date.now() },
    dailyBetRuns: { dayKey: guessDayKey(), used: 0 },
    dailyTrailRuns: { dayKey: guessDayKey(), used: 0 },
    dailyLogin: { dayKey: guessDayKey(), claimed: false },
    dailyTrailSidekicks: { dayKey: guessDayKey(), usedIds: [] },
    weeklyBets: { dayKey: guessDayKey(), usedIds: [] },
    weeklyTrail: { dayKey: guessDayKey(), usedIds: [] },
    unlocks: defaultUnlocks(),
  };
}

function withFreshMeta(economy) {
  const unlocks = normalizeUnlocks(economy.unlocks);
  return {
    ...economy,
    daily: normalizeDaily(economy.daily, unlocks.dailyGuessBase, Date.now(), regenMsFor(unlocks)),
    dailyBetRuns: normalizeDailyBetRuns(economy.dailyBetRuns),
    dailyTrailRuns: normalizeDailyTrailRuns(economy.dailyTrailRuns),
    dailyLogin: normalizeDailyLogin(economy.dailyLogin),
    dailyTrailSidekicks: normalizeDailyTrailSidekicks(economy.dailyTrailSidekicks),
    weeklyBets: normalizeWeekly(economy.weeklyBets),
    weeklyTrail: normalizeWeeklyTrail(economy.weeklyTrail),
    unlocks: normalizeUnlocks(economy.unlocks),
  };
}

export function getStarBetBonusDice(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).starDiceBonus;
}

export function getBoostBetBonusDice(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).boostDiceBonus;
}

export function getBetWinPointsForPhase(phase, economy = loadEconomy(), { superBet = false } = {}) {
  const unlocks = normalizeUnlocks(economy.unlocks);
  const label = String(phase || '');
  let points = BET_WIN_POINTS;
  if (label.startsWith('Top 8') && unlocks.top8Reward) points = unlocks.top8Reward;
  else if (label.startsWith('Top 64') && unlocks.top64Reward) points = unlocks.top64Reward;
  if (superBet) points += SUPER_BET_ROUND_BONUS;
  return points;
}

export function getTournamentWinPoints(economy = loadEconomy(), { superBet = false } = {}) {
  const unlocks = normalizeUnlocks(economy.unlocks);
  const base = unlocks.tournamentWinReward || TOURNAMENT_WIN_POINTS;
  return base + (superBet ? SUPER_BET_ROUND_BONUS : 0);
}

export function hasSimulateAllUnlock(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).simulateAll;
}

export function getMaxStarBets(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).starSlots;
}

export function getMaxBoostBets(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).boostSlots;
}

export function hasRandomSelectUnlock(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).randomSelect;
}

export function hasSuperBetExtraLifeUnlock(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).superBetExtraLife;
}

export function hasBetSeedingUnlock(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).betSeeding;
}

/** Milliseconds between each die in a Betting roll. 2000, then 1000, then 500. */
export function getDiceRollMs(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).diceRollMs;
}

/** Rerolls of the current dice match allowed in one tournament. 0, 1, 3, or 5. */
export function getMatchRerolls(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).matchRerolls;
}

function otherBettingUnlocksOwned(economy) {
  return Object.keys(SHOP_UNLOCKS)
    .filter((id) => id !== 'simulateAll')
    .every((id) => isShopUnlockOwned(id, economy));
}

export function buyShopUnlock(unlockId, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const item = Object.values(SHOP_UNLOCKS).find((entry) => entry.id === unlockId);
  if (!item) return { ok: false, reason: 'Unknown shop item.', economy: state };

  if (unlockId === 'simulateAll' && !otherBettingUnlocksOwned(state)) {
    return {
      ok: false,
      reason: 'Buy every other betting upgrade before Simulate all.',
      economy: state,
    };
  }

  if (item.requires === 'top8Tier1' && state.unlocks.top8Reward < TOP8_REWARD_TIER1) {
    return {
      ok: false,
      reason: `Buy the Top 8 → ${TOP8_REWARD_TIER1} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (item.requires === 'top8Tier2' && state.unlocks.top8Reward < TOP8_REWARD_TIER2) {
    return {
      ok: false,
      reason: `Buy the Top 8 → ${TOP8_REWARD_TIER2} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (item.requires === 'top8Tier3' && state.unlocks.top8Reward < TOP8_REWARD_TIER3) {
    return {
      ok: false,
      reason: `Buy the Top 8 → ${TOP8_REWARD_TIER3} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (item.requires === 'top64Tier1' && state.unlocks.top64Reward < TOP64_REWARD_TIER1) {
    return {
      ok: false,
      reason: `Buy the Top 64 → ${TOP64_REWARD_TIER1} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (item.requires === 'top64Tier2' && state.unlocks.top64Reward < TOP64_REWARD_TIER2) {
    return {
      ok: false,
      reason: `Buy the Top 64 → ${TOP64_REWARD_TIER2} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (item.requires === 'top64Tier3' && state.unlocks.top64Reward < TOP64_REWARD_TIER3) {
    return {
      ok: false,
      reason: `Buy the Top 64 → ${TOP64_REWARD_TIER3} weebucks upgrade first.`,
      economy: state,
    };
  }
  if (
    item.requires === 'tournamentWinTier1' &&
    state.unlocks.tournamentWinReward < TOURNAMENT_WIN_REWARD_TIER1
  ) {
    return {
      ok: false,
      reason: `Buy Tournament win → ${TOURNAMENT_WIN_REWARD_TIER1} weebucks first.`,
      economy: state,
    };
  }
  if (
    item.requires === 'tournamentWinTier2' &&
    state.unlocks.tournamentWinReward < TOURNAMENT_WIN_REWARD_TIER2
  ) {
    return {
      ok: false,
      reason: `Buy Tournament win → ${TOURNAMENT_WIN_REWARD_TIER2} weebucks first.`,
      economy: state,
    };
  }
  if (item.requires && item.diceKind && !isShopUnlockOwned(item.requires, state)) {
    const needed = SHOP_UNLOCKS[item.requires];
    return { ok: false, reason: `Buy ${needed?.label || 'the previous upgrade'} first.`, economy: state };
  }
  if (item.requires && SHOP_UNLOCKS[item.requires]?.runs != null) {
    const needed = SHOP_UNLOCKS[item.requires];
    if (state.unlocks.dailyBetRuns < needed.runs) {
      return {
        ok: false,
        reason: `Buy ${needed.label} first.`,
        economy: state,
      };
    }
  }
  if (item.requires === 'diceRollTier1' && state.unlocks.diceRollMs > 1000) {
    return { ok: false, reason: 'Buy Dice roller → 1 second first.', economy: state };
  }
  if (item.requires === 'rerollMatchTier1' && state.unlocks.matchRerolls < MATCH_REROLLS_TIER1) {
    return { ok: false, reason: 'Buy Reroll match → 1 first.', economy: state };
  }
  if (item.requires === 'rerollMatchTier2' && state.unlocks.matchRerolls < MATCH_REROLLS_TIER2) {
    return { ok: false, reason: 'Buy Reroll match → 3 first.', economy: state };
  }

  const already =
    (unlockId === 'simulateAll' && state.unlocks.simulateAll) ||
    (item.diceKind === 'star' && state.unlocks.starDiceBonus >= item.dice) ||
    (item.diceKind === 'boost' && state.unlocks.boostDiceBonus >= item.dice) ||
    (unlockId === 'randomSelect' && state.unlocks.randomSelect) ||
    (unlockId === 'superBetExtraLife' && state.unlocks.superBetExtraLife) ||
    (unlockId === 'betSeeding' && state.unlocks.betSeeding) ||
    (unlockId === 'top8Tier1' && state.unlocks.top8Reward >= TOP8_REWARD_TIER1) ||
    (unlockId === 'top8Tier2' && state.unlocks.top8Reward >= TOP8_REWARD_TIER2) ||
    (unlockId === 'top8Tier3' && state.unlocks.top8Reward >= TOP8_REWARD_TIER3) ||
    (unlockId === 'top8Tier4' && state.unlocks.top8Reward >= TOP8_REWARD_TIER4) ||
    (unlockId === 'top64Tier1' && state.unlocks.top64Reward >= TOP64_REWARD_TIER1) ||
    (unlockId === 'top64Tier2' && state.unlocks.top64Reward >= TOP64_REWARD_TIER2) ||
    (unlockId === 'top64Tier3' && state.unlocks.top64Reward >= TOP64_REWARD_TIER3) ||
    (unlockId === 'top64Tier4' && state.unlocks.top64Reward >= TOP64_REWARD_TIER4) ||
    (unlockId === 'tournamentWinTier1' &&
      state.unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER1) ||
    (unlockId === 'tournamentWinTier2' &&
      state.unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER2) ||
    (unlockId === 'tournamentWinTier3' &&
      state.unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER3) ||
    (item.runs != null && state.unlocks.dailyBetRuns >= item.runs) ||
    (unlockId === 'diceRollTier1' && state.unlocks.diceRollMs <= 1000) ||
    (unlockId === 'diceRollTier2' && state.unlocks.diceRollMs <= 500) ||
    (unlockId === 'rerollMatchTier1' && state.unlocks.matchRerolls >= MATCH_REROLLS_TIER1) ||
    (unlockId === 'rerollMatchTier2' && state.unlocks.matchRerolls >= MATCH_REROLLS_TIER2) ||
    (unlockId === 'rerollMatchTier3' && state.unlocks.matchRerolls >= MATCH_REROLLS_TIER3);

  if (already) return { ok: false, reason: 'Already owned.', economy: state };
  if (state.points < item.cost) {
    return { ok: false, reason: `Need ${item.cost} weebucks.`, economy: state };
  }

  state.points -= item.cost;
  if (unlockId === 'simulateAll') state.unlocks.simulateAll = true;
  if (item.diceKind === 'star') state.unlocks.starDiceBonus = item.dice;
  if (item.diceKind === 'boost') state.unlocks.boostDiceBonus = item.dice;
  if (unlockId === 'randomSelect') state.unlocks.randomSelect = true;
  if (unlockId === 'superBetExtraLife') state.unlocks.superBetExtraLife = true;
  if (unlockId === 'betSeeding') state.unlocks.betSeeding = true;
  if (unlockId === 'top8Tier1') state.unlocks.top8Reward = TOP8_REWARD_TIER1;
  if (unlockId === 'top8Tier2') state.unlocks.top8Reward = TOP8_REWARD_TIER2;
  if (unlockId === 'top8Tier3') state.unlocks.top8Reward = TOP8_REWARD_TIER3;
  if (unlockId === 'top8Tier4') state.unlocks.top8Reward = TOP8_REWARD_TIER4;
  if (unlockId === 'top64Tier1') state.unlocks.top64Reward = TOP64_REWARD_TIER1;
  if (unlockId === 'top64Tier2') state.unlocks.top64Reward = TOP64_REWARD_TIER2;
  if (unlockId === 'top64Tier3') state.unlocks.top64Reward = TOP64_REWARD_TIER3;
  if (unlockId === 'top64Tier4') state.unlocks.top64Reward = TOP64_REWARD_TIER4;
  if (unlockId === 'tournamentWinTier1') {
    state.unlocks.tournamentWinReward = TOURNAMENT_WIN_REWARD_TIER1;
  }
  if (unlockId === 'tournamentWinTier2') {
    state.unlocks.tournamentWinReward = TOURNAMENT_WIN_REWARD_TIER2;
  }
  if (unlockId === 'tournamentWinTier3') {
    state.unlocks.tournamentWinReward = TOURNAMENT_WIN_REWARD_TIER3;
  }
  if (item.runs != null) state.unlocks.dailyBetRuns = item.runs;
  if (unlockId === 'diceRollTier1') state.unlocks.diceRollMs = 1000;
  if (unlockId === 'diceRollTier2') state.unlocks.diceRollMs = 500;
  if (unlockId === 'rerollMatchTier1') state.unlocks.matchRerolls = MATCH_REROLLS_TIER1;
  if (unlockId === 'rerollMatchTier2') state.unlocks.matchRerolls = MATCH_REROLLS_TIER2;
  if (unlockId === 'rerollMatchTier3') state.unlocks.matchRerolls = MATCH_REROLLS_TIER3;

  return { ok: true, economy: write(state) };
}

function reconcileGuessStock(daily, cap, now, regenMs = GUESS_REGEN_MS) {
  const stock = Math.max(0, Number(daily.stock) || 0);
  const updatedAt = Number(daily.updatedAt) || now;
  if (stock >= cap) return { stock, updatedAt };
  const elapsed = Math.max(0, now - updatedAt);
  const gained = Math.floor(elapsed / regenMs);
  if (gained <= 0) return { stock, updatedAt };
  const nextStock = Math.min(cap, stock + gained);
  return {
    stock: nextStock,
    updatedAt: nextStock >= cap ? now : updatedAt + gained * regenMs,
  };
}

function regenMsFor(unlocks) {
  const minutes = Number(unlocks?.guessRegenMinutes) || GUESS_REGEN_BASE_MINUTES;
  return minutes * 60 * 1000;
}

function applyDaily(economy, now = Date.now()) {
  const unlocks = normalizeUnlocks(economy?.unlocks);
  return normalizeDaily(economy?.daily, unlocks.dailyGuessBase, now, regenMsFor(unlocks));
}

function normalizeDaily(daily, cap = DAILY_GUESS_BASE, now = Date.now(), regenMs = GUESS_REGEN_MS) {
  const limit = Math.max(1, Number(cap) || DAILY_GUESS_BASE);
  if (daily && Number.isFinite(Number(daily.stock)) && daily.updatedAt != null) {
    return reconcileGuessStock(
      { stock: Number(daily.stock), updatedAt: Number(daily.updatedAt) },
      limit,
      now,
      regenMs,
    );
  }
  const bonus = Math.max(0, Number(daily?.bonus) || 0);
  const used = Math.max(0, Number(daily?.used) || 0);
  return reconcileGuessStock({ stock: Math.max(0, limit + bonus - used), updatedAt: now }, limit, now, regenMs);
}

function normalizeDailyBetRuns(dailyBetRuns) {
  const dayKey = guessDayKey();
  if (!dailyBetRuns || dailyBetRuns.dayKey !== dayKey) {
    return { dayKey, used: 0 };
  }
  return {
    dayKey,
    used: Math.max(0, Number(dailyBetRuns.used) || 0),
  };
}

function normalizeDailyTrailRuns(dailyTrailRuns) {
  const dayKey = guessDayKey();
  if (!dailyTrailRuns || dailyTrailRuns.dayKey !== dayKey) {
    return { dayKey, used: 0 };
  }
  return {
    dayKey,
    used: Math.max(0, Number(dailyTrailRuns.used) || 0),
  };
}

function normalizeDailyLogin(dailyLogin) {
  const dayKey = guessDayKey();
  if (!dailyLogin || dailyLogin.dayKey !== dayKey) {
    return { dayKey, claimed: false };
  }
  return {
    dayKey,
    claimed: !!dailyLogin.claimed,
  };
}

/** Sidekicks used on a ranked Trail run rest until the next 6:00 AM Central guess-day. */
function normalizeDailyTrailSidekicks(dailyTrailSidekicks) {
  const dayKey = guessDayKey();
  if (!dailyTrailSidekicks || dailyTrailSidekicks.dayKey !== dayKey) {
    return { dayKey, usedIds: [] };
  }
  return {
    dayKey,
    usedIds: Array.isArray(dailyTrailSidekicks.usedIds)
      ? dailyTrailSidekicks.usedIds.filter((id) => typeof id === 'string')
      : [],
  };
}

/** Bet and Trail skin locks clear at 6:00 AM Central, with hangman attempts. Old Monday locks are dropped. */
function normalizeDailySkinLock(entry) {
  const dayKey = guessDayKey();
  if (!entry || entry.dayKey !== dayKey) {
    return { dayKey, usedIds: [] };
  }
  return {
    dayKey,
    usedIds: Array.isArray(entry.usedIds)
      ? entry.usedIds.filter((id) => typeof id === 'string')
      : [],
  };
}

function normalizeWeeklyTrail(weekly) {
  return normalizeDailySkinLock(weekly);
}

function normalizeWeekly(weekly) {
  return normalizeDailySkinLock(weekly);
}

function chicagoParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: CST,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const get = (type) => Number(parts.find((part) => part.type === type)?.value);
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
    second: get('second'),
  };
}

function formatDayKey(year, month, day) {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

/** Instant for a Chicago wall-clock time on a given Chicago calendar date. */
function chicagoWallTimeToUtc(year, month, day, hour = 6, minute = 0, second = 0) {
  let guess = Date.UTC(year, month - 1, day, hour + 6, minute, second);
  for (let i = 0; i < 6; i += 1) {
    const parts = chicagoParts(new Date(guess));
    const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
    const want = Date.UTC(year, month - 1, day, hour, minute, second);
    const delta = want - asUtc;
    if (delta === 0) break;
    guess += delta;
  }
  return new Date(guess);
}

/** Calendar date key in America/Chicago (YYYY-MM-DD). */
export function cstDayKey(date = new Date()) {
  const { year, month, day } = chicagoParts(date);
  return formatDayKey(year, month, day);
}

/**
 * Guess-day key in America/Chicago.
 * A new day starts at 6:00 AM CST/CDT — before that, still the previous day.
 */
export function guessDayKey(date = new Date()) {
  const { year, month, day, hour } = chicagoParts(date);
  const cursor = new Date(Date.UTC(year, month - 1, day));
  if (hour < 6) cursor.setUTCDate(cursor.getUTCDate() - 1);
  return formatDayKey(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, cursor.getUTCDate());
}

/** Next daily guess reset (6:00 AM America/Chicago). */
export function getNextGuessResetAt(date = new Date()) {
  const { year, month, day, hour } = chicagoParts(date);
  const cursor = new Date(Date.UTC(year, month - 1, day));
  if (hour >= 6) cursor.setUTCDate(cursor.getUTCDate() + 1);
  return chicagoWallTimeToUtc(cursor.getUTCFullYear(), cursor.getUTCMonth() + 1, cursor.getUTCDate(), 6, 0, 0);
}

export function getMsUntilGuessReset(date = new Date()) {
  return Math.max(0, getNextGuessResetAt(date).getTime() - date.getTime());
}

/** Milliseconds until the next free hangman attempt. 0 when the bank is already at the cap. */
export function getMsUntilNextGuess(economy = loadEconomy(), now = Date.now()) {
  const state = withFreshMeta(economy);
  if (state.daily.stock >= state.unlocks.dailyGuessBase) return 0;
  const updatedAt = Number(state.daily.updatedAt) || now;
  const elapsed = Math.max(0, now - updatedAt);
  return regenMsFor(state.unlocks) - (elapsed % regenMsFor(state.unlocks));
}

/** Persist any attempts that finished regenerating while the game was open. */
export function refreshGuessStock(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const previous = economy?.daily || {};
  const changed = state.daily.stock !== previous.stock || state.daily.updatedAt !== previous.updatedAt;
  if (!changed) return { economy: state, changed: false };
  return { economy: write(state), changed: true };
}

export function formatCountdown(ms) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function loadEconomy() {
  const state = read();
  const unlocks = normalizeUnlocks(state.unlocks);
  state.daily = normalizeDaily(state.daily, unlocks.dailyGuessBase, Date.now(), regenMsFor(unlocks));
  state.dailyBetRuns = normalizeDailyBetRuns(state.dailyBetRuns);
  state.dailyTrailRuns = normalizeDailyTrailRuns(state.dailyTrailRuns);
  state.dailyLogin = normalizeDailyLogin(state.dailyLogin);
  state.dailyTrailSidekicks = normalizeDailyTrailSidekicks(state.dailyTrailSidekicks);
  state.weeklyBets = normalizeWeekly(state.weeklyBets);
  state.weeklyTrail = normalizeWeeklyTrail(state.weeklyTrail);
  return write(state);
}

/** Award the once-per-day login weebuck bonus if it has not been claimed yet. */
export function claimDailyLoginBonus(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  state.dailyLogin = normalizeDailyLogin(state.dailyLogin);
  if (state.dailyLogin.claimed) {
    return { ok: false, awarded: 0, alreadyClaimed: true, economy: write(state) };
  }
  state.points = Math.max(0, (Number(state.points) || 0) + DAILY_LOGIN_BONUS);
  addEarnedWeebucks(DAILY_LOGIN_BONUS);
  state.dailyLogin = { dayKey: guessDayKey(), claimed: true };
  return {
    ok: true,
    awarded: DAILY_LOGIN_BONUS,
    alreadyClaimed: false,
    economy: write(state),
  };
}

/** Wipe weebucks, unlocks, sidekicks, and reset daily attempts / betting runs. */
export function resetEconomy() {
  return write(defaultEconomy());
}

export function getDailyBetRunLimit(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).dailyBetRuns;
}

export function getDailyBetRunsRemaining(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  return Math.max(0, getDailyBetRunLimit(state) - state.dailyBetRuns.used);
}

export function canStartBettingRun(economy = loadEconomy()) {
  return getDailyBetRunsRemaining(economy) > 0;
}

export function spendBettingRun(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  if (state.dailyBetRuns.used >= getDailyBetRunLimit(state)) {
    return { ok: false, reason: 'No betting runs left today.', economy: state };
  }
  state.dailyBetRuns = { ...state.dailyBetRuns, used: state.dailyBetRuns.used + 1 };
  return { ok: true, economy: write(state) };
}

export function getDailyGuessLimit(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).dailyGuessBase;
}

export function setStarBetSlots(slots, economy = loadEconomy()) {
  const next = slots >= STAR_BETS_TIER2 ? STAR_BETS_TIER2 : slots >= STAR_BETS_TIER1 ? STAR_BETS_TIER1 : BASE_STAR_BETS;
  const state = withFreshMeta(economy);
  const current = normalizeUnlocks(state.unlocks).starSlots;
  if (next <= current) return state;
  state.unlocks = { ...state.unlocks, starSlots: next };
  return write(state);
}

export function setBoostBetSlots(slots, economy = loadEconomy()) {
  const next = slots >= BOOST_BETS_TIER2 ? BOOST_BETS_TIER2 : slots >= BOOST_BETS_TIER1 ? BOOST_BETS_TIER1 : BASE_BOOST_BETS;
  const state = withFreshMeta(economy);
  const current = normalizeUnlocks(state.unlocks).boostSlots;
  if (next <= current) return state;
  state.unlocks = { ...state.unlocks, boostSlots: next };
  return write(state);
}

export function setDailyGuessBase(base, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const next = [60, 70, 80].includes(base) ? base : DAILY_GUESS_BASE;
  const current = state.unlocks.dailyGuessBase || DAILY_GUESS_BASE;
  if (next <= current) return state;
  state.unlocks = { ...state.unlocks, dailyGuessBase: next };
  return write(state);
}

export function grantSidekickById(id, economy = loadEconomy()) {
  if (!id) return economy;
  const state = withFreshMeta(economy);
  if ((state.ownedSidekickIds || []).includes(id)) return state;
  state.ownedSidekickIds = [...state.ownedSidekickIds, id];
  return write(state);
}

export function getDailyGuessesRemaining(economy = loadEconomy()) {
  return withFreshMeta(economy).daily.stock;
}

export function canSpendGuess(economy = loadEconomy()) {
  return getDailyGuessesRemaining(economy) > 0;
}

export function spendGuess(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  if (state.daily.stock <= 0) return { ok: false, economy: state };
  const wasFull = state.daily.stock >= state.unlocks.dailyGuessBase;
  state.daily = {
    stock: state.daily.stock - 1,
    updatedAt: wasFull ? Date.now() : state.daily.updatedAt,
  };
  return { ok: true, economy: write(state) };
}

export function addPoints(amount, economy = loadEconomy()) {
  const state = {
    ...economy,
    points: Math.max(0, (Number(economy.points) || 0) + amount),
    daily: applyDaily(economy),
    weeklyBets: normalizeWeekly(economy.weeklyBets),
    unlocks: normalizeUnlocks(economy.unlocks),
  };
  if (amount > 0) addEarnedWeebucks(amount);
  return write(state);
}

/** One-time 10000 weebucks when the player finishes the outfit catalogue. */
export function awardCatalogCompleteBonus(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  if (state.unlocks.catalogCompleteBonusPaid) {
    return { ok: false, awarded: 0, economy: state };
  }
  state.unlocks = { ...state.unlocks, catalogCompleteBonusPaid: true };
  state.points = Math.max(0, (Number(state.points) || 0) + CATALOG_COMPLETE_BONUS);
  return { ok: true, awarded: CATALOG_COMPLETE_BONUS, economy: write(state) };
}

export function isShopUnlockOwned(unlockId, economy = loadEconomy()) {
  const unlocks = normalizeUnlocks(economy.unlocks);
  if (unlockId === 'simulateAll') return unlocks.simulateAll;
  if (SHOP_UNLOCKS[unlockId]?.diceKind === 'star') {
    return unlocks.starDiceBonus >= SHOP_UNLOCKS[unlockId].dice;
  }
  if (SHOP_UNLOCKS[unlockId]?.diceKind === 'boost') {
    return unlocks.boostDiceBonus >= SHOP_UNLOCKS[unlockId].dice;
  }
  if (unlockId === 'randomSelect') return unlocks.randomSelect;
  if (unlockId === 'superBetExtraLife') return unlocks.superBetExtraLife;
  if (unlockId === 'betSeeding') return unlocks.betSeeding;
  if (unlockId === 'top8Tier1') return unlocks.top8Reward >= TOP8_REWARD_TIER1;
  if (unlockId === 'top8Tier2') return unlocks.top8Reward >= TOP8_REWARD_TIER2;
  if (unlockId === 'top8Tier3') return unlocks.top8Reward >= TOP8_REWARD_TIER3;
  if (unlockId === 'top8Tier4') return unlocks.top8Reward >= TOP8_REWARD_TIER4;
  if (unlockId === 'top64Tier1') return unlocks.top64Reward >= TOP64_REWARD_TIER1;
  if (unlockId === 'top64Tier2') return unlocks.top64Reward >= TOP64_REWARD_TIER2;
  if (unlockId === 'top64Tier3') return unlocks.top64Reward >= TOP64_REWARD_TIER3;
  if (unlockId === 'top64Tier4') return unlocks.top64Reward >= TOP64_REWARD_TIER4;
  if (unlockId === 'tournamentWinTier1') {
    return unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER1;
  }
  if (unlockId === 'tournamentWinTier2') {
    return unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER2;
  }
  if (unlockId === 'tournamentWinTier3') {
    return unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER3;
  }
  if (SHOP_UNLOCKS[unlockId]?.runs != null) {
    return unlocks.dailyBetRuns >= SHOP_UNLOCKS[unlockId].runs;
  }
  if (unlockId === 'diceRollTier1') return unlocks.diceRollMs <= 1000;
  if (unlockId === 'diceRollTier2') return unlocks.diceRollMs <= 500;
  if (unlockId === 'rerollMatchTier1') return unlocks.matchRerolls >= MATCH_REROLLS_TIER1;
  if (unlockId === 'rerollMatchTier2') return unlocks.matchRerolls >= MATCH_REROLLS_TIER2;
  if (unlockId === 'rerollMatchTier3') return unlocks.matchRerolls >= MATCH_REROLLS_TIER3;
  return false;
}

export function isFortHangUnlockOwned(unlockId, economy = loadEconomy()) {
  const item = FORTHANG_SHOP_UNLOCKS[unlockId];
  if (!item) return false;
  return normalizeUnlocks(economy.unlocks).guessRegenMinutes <= item.minutes;
}

export function isFortHangUnlockAvailable(unlockId, economy = loadEconomy()) {
  const item = FORTHANG_SHOP_UNLOCKS[unlockId];
  if (!item || isFortHangUnlockOwned(unlockId, economy)) return false;
  if (!item.requires) return true;
  return isFortHangUnlockOwned(item.requires, economy);
}

export function buyFortHangUnlock(unlockId, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const item = FORTHANG_SHOP_UNLOCKS[unlockId];
  if (!item) return { ok: false, reason: 'Unknown shop item.', economy: state };
  if (isFortHangUnlockOwned(unlockId, state)) {
    return { ok: false, reason: 'Already owned.', economy: state };
  }
  if (item.requires && !isFortHangUnlockOwned(item.requires, state)) {
    const previous = FORTHANG_SHOP_UNLOCKS[item.requires];
    return {
      ok: false,
      reason: `Buy the ${previous?.minutes ?? 'previous'} minute timer first.`,
      economy: state,
    };
  }
  if (state.points < item.cost) {
    return { ok: false, reason: `Need ${item.cost} weebucks.`, economy: state };
  }
  state.points -= item.cost;
  state.unlocks = { ...state.unlocks, guessRegenMinutes: item.minutes };
  return { ok: true, economy: write(state) };
}

/** Permanent shop unlocks only (excludes consumable guess packs and sidekick rolls). */
export function countPermanentShopUpgrades(economy = loadEconomy()) {
  const bettingIds = Object.keys(SHOP_UNLOCKS);
  const trailIds = Object.keys(TRAIL_SHOP_UNLOCKS);
  const fortHangIds = Object.keys(FORTHANG_SHOP_UNLOCKS);
  let owned = 0;
  for (const id of bettingIds) {
    if (isShopUnlockOwned(id, economy)) owned += 1;
  }
  for (const id of trailIds) {
    if (isTrailShopUnlockOwned(id, economy)) owned += 1;
  }
  for (const id of fortHangIds) {
    if (isFortHangUnlockOwned(id, economy)) owned += 1;
  }
  for (const id of MUSIC_SHOP_IDS) {
    if (isMusicTrackOwned(id, economy)) owned += 1;
  }
  return { owned, total: bettingIds.length + trailIds.length + fortHangIds.length + MUSIC_SHOP_IDS.length };
}

export function isShopUnlockAvailable(unlockId, economy = loadEconomy()) {
  const unlocks = normalizeUnlocks(economy.unlocks);
  if (isShopUnlockOwned(unlockId, economy)) return false;
  if (unlockId === 'simulateAll') return otherBettingUnlocksOwned(economy);
  if (unlockId === 'top8Tier2') return unlocks.top8Reward >= TOP8_REWARD_TIER1;
  if (unlockId === 'top8Tier3') return unlocks.top8Reward >= TOP8_REWARD_TIER2;
  if (unlockId === 'top8Tier4') return unlocks.top8Reward >= TOP8_REWARD_TIER3;
  if (unlockId === 'top64Tier2') return unlocks.top64Reward >= TOP64_REWARD_TIER1;
  if (unlockId === 'top64Tier3') return unlocks.top64Reward >= TOP64_REWARD_TIER2;
  if (unlockId === 'top64Tier4') return unlocks.top64Reward >= TOP64_REWARD_TIER3;
  if (unlockId === 'tournamentWinTier2') {
    return unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER1;
  }
  if (unlockId === 'tournamentWinTier3') {
    return unlocks.tournamentWinReward >= TOURNAMENT_WIN_REWARD_TIER2;
  }
  if (SHOP_UNLOCKS[unlockId]?.requires && SHOP_UNLOCKS[SHOP_UNLOCKS[unlockId].requires]?.runs != null) {
    return unlocks.dailyBetRuns >= SHOP_UNLOCKS[SHOP_UNLOCKS[unlockId].requires].runs;
  }
  if (SHOP_UNLOCKS[unlockId]?.diceKind && SHOP_UNLOCKS[unlockId].requires) {
    return isShopUnlockOwned(SHOP_UNLOCKS[unlockId].requires, economy);
  }
  if (unlockId === 'diceRollTier2') return unlocks.diceRollMs <= 1000;
  if (unlockId === 'rerollMatchTier2') return unlocks.matchRerolls >= MATCH_REROLLS_TIER1;
  if (unlockId === 'rerollMatchTier3') return unlocks.matchRerolls >= MATCH_REROLLS_TIER2;
  return true;
}

export function buyGuessPack(economy = loadEconomy(), pack = GUESS_PACKS[0]) {
  const state = withFreshMeta(economy);
  const cost = Number(pack?.cost) || 0;
  const amount = Number(pack?.amount) || 0;
  if (!cost || !amount) {
    return { ok: false, reason: 'Invalid guess pack.', economy: state };
  }
  if (state.points < cost) {
    return { ok: false, reason: `Need ${cost} weebucks.`, economy: state };
  }
  state.points -= cost;
  state.daily = { stock: state.daily.stock + amount, updatedAt: state.daily.updatedAt };
  return { ok: true, economy: write(state), amount };
}

export function grantRandomLoadingScreen(screens, economy = loadEconomy()) {
  const owned = new Set(economy.ownedLoadingScreenIds || []);
  const pool = (screens || []).filter((screen) => screen?.id && !owned.has(screen.id));
  if (!pool.length) return { economy, screen: null };
  const screen = pool[Math.floor(Math.random() * pool.length)];
  return {
    screen,
    economy: write({
      ...economy,
      ownedLoadingScreenIds: [...(economy.ownedLoadingScreenIds || []), screen.id],
    }),
  };
}

export function revokeLoadingScreen(id, economy = loadEconomy()) {
  if (!id) return economy;
  const owned = economy.ownedLoadingScreenIds || [];
  if (!owned.includes(id)) return economy;
  return write({
    ...economy,
    ownedLoadingScreenIds: owned.filter((ownedId) => ownedId !== id),
  });
}

export function isMusicTrackOwned(trackId, economy = loadEconomy()) {
  return (economy.ownedMusicIds || []).includes(trackId);
}

export function buyMusicTrack(trackId, economy = loadEconomy()) {
  const state = {
    ...economy,
    ownedMusicIds: [...(economy.ownedMusicIds || [])],
  };
  if (!MUSIC_SHOP_IDS.includes(trackId)) {
    return { ok: false, reason: 'That song is not for sale.', economy: state };
  }
  if (state.ownedMusicIds.includes(trackId)) {
    return { ok: false, reason: 'You already own that song.', economy: state };
  }
  if ((Number(state.points) || 0) < MUSIC_TRACK_COST) {
    return { ok: false, reason: `Need ${MUSIC_TRACK_COST} weebucks.`, economy: state };
  }
  state.points -= MUSIC_TRACK_COST;
  state.ownedMusicIds.push(trackId);
  return { ok: true, economy: write(state) };
}

function pickFromPool(pool) {
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

function rollOneSidekick(sidekicks) {
  const rollable = sidekicks.filter((sidekick) => !isAchievementSidekickName(sidekick.name));
  const ultraPool = rollable.filter((sidekick) => ULTRA_RARE_SIDEKICK_NAMES.has(sidekick.name));
  const rarePool = rollable.filter(
    (sidekick) =>
      RARE_SIDEKICK_NAMES.has(sidekick.name) && !ULTRA_RARE_SIDEKICK_NAMES.has(sidekick.name),
  );
  const commonPool = rollable.filter(
    (sidekick) =>
      !RARE_SIDEKICK_NAMES.has(sidekick.name) && !ULTRA_RARE_SIDEKICK_NAMES.has(sidekick.name),
  );

  const roll = Math.random();
  let rarity = 'common';
  let pick = null;

  if (roll < ULTRA_RARE_ROLL_CHANCE) {
    pick = pickFromPool(ultraPool);
    rarity = 'ultra';
  } else if (roll < ULTRA_RARE_ROLL_CHANCE + RARE_ROLL_CHANCE) {
    pick = pickFromPool(rarePool);
    rarity = 'rare';
  }

  if (!pick) {
    pick = pickFromPool(commonPool) ?? pickFromPool(rollable);
    rarity = pick ? getSidekickRarity(pick) : 'common';
  }

  return pick ? { sidekick: pick, rarity } : null;
}

/**
 * Roll one or more sidekicks. Duplicates are allowed and counted.
 * Each roll: 1% ultra rare, 10% rare, otherwise common.
 */
export function rollRandomSidekick(sidekicks, economy = loadEconomy(), options = {}) {
  const count = Math.max(1, Number(options.count) || 1);
  const cost = Number(options.cost) || SIDEKICK_ROLLS.find((pack) => pack.count === count)?.cost || count * 100;
  const state = {
    ...economy,
    ownedSidekickIds: [...(economy.ownedSidekickIds || [])],
    daily: applyDaily(economy),
    weeklyBets: normalizeWeekly(economy.weeklyBets),
  };
  if (!sidekicks.length) {
    return { ok: false, reason: 'No sidekicks available.', economy: state };
  }
  if (state.points < cost) {
    return { ok: false, reason: `Need ${cost} weebucks.`, economy: state };
  }

  const results = [];
  for (let i = 0; i < count; i += 1) {
    const rolled = rollOneSidekick(sidekicks);
    if (!rolled) break;
    const alreadyOwned = state.ownedSidekickIds.includes(rolled.sidekick.id);
    state.ownedSidekickIds.push(rolled.sidekick.id);
    results.push({
      sidekick: rolled.sidekick,
      rarity: rolled.rarity,
      duplicate: alreadyOwned,
    });
  }

  if (!results.length) {
    return { ok: false, reason: 'Could not roll a sidekick.', economy: state };
  }

  state.points -= cost;
  return {
    ok: true,
    sidekick: results[0].sidekick,
    results,
    economy: write(state),
  };
}

export function isSidekickOwned(economy, sidekickId) {
  return (economy.ownedSidekickIds || []).includes(sidekickId);
}

/** Remap legacy `sidekick-*` ids onto current Fortnite API companion ids. */
export function migrateOwnedSidekickIds(ownedIds, sidekicks) {
  if (!Array.isArray(ownedIds) || !sidekicks?.length) return ownedIds || [];
  const byId = new Set(sidekicks.map((sidekick) => sidekick.id));
  const byName = new Map(
    sidekicks.map((sidekick) => [String(sidekick.name).trim().toLowerCase(), sidekick.id]),
  );

  return ownedIds.map((id) => {
    if (byId.has(id)) return id;
    const slug = String(id)
      .replace(/^sidekick-/i, '')
      .replace(/-/g, ' ')
      .trim()
      .toLowerCase();
    if (byName.has(slug)) return byName.get(slug);
    for (const [name, nextId] of byName) {
      if (name.includes(slug) || slug.includes(name)) return nextId;
    }
    return id;
  });
}

export function getSidekickCount(economy, sidekickId) {
  return (economy.ownedSidekickIds || []).filter((id) => id === sidekickId).length;
}

export function countOwnedSidekickKinds(economy) {
  return new Set(economy.ownedSidekickIds || []).size;
}

export function getLockedBetIds(economy = loadEconomy()) {
  const weekly = normalizeWeekly(economy.weeklyBets);
  return new Set(weekly.usedIds);
}

export function isBetSkinLocked(skinId, economy = loadEconomy()) {
  return getLockedBetIds(economy).has(skinId);
}

/** Lock bet skins until the next 6:00 AM Central reset. */
export function lockBetSkins(skinIds, economy = loadEconomy()) {
  const state = {
    ...economy,
    daily: applyDaily(economy),
    weeklyBets: normalizeWeekly(economy.weeklyBets),
  };
  const used = new Set(state.weeklyBets.usedIds);
  for (const id of skinIds) {
    if (id) used.add(id);
  }
  state.weeklyBets = { dayKey: state.weeklyBets.dayKey, usedIds: [...used] };
  return write(state);
}

/** Remove skins from today's bet lock so a discarded run can be picked again. */
export function unlockBetSkins(skinIds, economy = loadEconomy()) {
  const state = {
    ...economy,
    daily: applyDaily(economy),
    weeklyBets: normalizeWeekly(economy.weeklyBets),
  };
  const drop = new Set(skinIds);
  state.weeklyBets = {
    dayKey: state.weeklyBets.dayKey,
    usedIds: state.weeklyBets.usedIds.filter((id) => !drop.has(id)),
  };
  return write(state);
}

export function getMaxDailyTrailRuns(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).dailyTrailRuns;
}

export function getDailyTrailRunsRemaining(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  return Math.max(0, getMaxDailyTrailRuns(state) - state.dailyTrailRuns.used);
}

export function canStartTrailRun(economy = loadEconomy()) {
  return getDailyTrailRunsRemaining(economy) > 0;
}

export function spendTrailRun(economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const maxRuns = getMaxDailyTrailRuns(state);
  if (state.dailyTrailRuns.used >= maxRuns) {
    return { ok: false, reason: 'No Battle Bus Trail runs left today.', economy: state };
  }
  state.dailyTrailRuns = { ...state.dailyTrailRuns, used: state.dailyTrailRuns.used + 1 };
  return { ok: true, economy: write(state) };
}

export function getTrailStormResist(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).trailStormResist;
}

export function getTrailFightResist(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).trailFightResist;
}

export function getTrailSurvivorPayout(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).trailSurvivorPayout;
}

export function getTrailFallenPayout(economy = loadEconomy()) {
  return normalizeUnlocks(economy.unlocks).trailFallenPayout;
}

export function getLockedTrailSkinIds(economy = loadEconomy()) {
  return new Set(normalizeWeeklyTrail(economy.weeklyTrail).usedIds);
}

export function lockTrailSkins(skinIds, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const used = new Set(state.weeklyTrail.usedIds);
  for (const id of skinIds) {
    if (id) used.add(id);
  }
  state.weeklyTrail = { dayKey: state.weeklyTrail.dayKey, usedIds: [...used] };
  return write(state);
}

/** Sidekicks resting after a ranked Trail run (clears at 6:00 AM Central with hangman attempts). */
export function getLockedTrailSidekickIds(economy = loadEconomy()) {
  return new Set(normalizeDailyTrailSidekicks(economy.dailyTrailSidekicks).usedIds);
}

export function isTrailSidekickLocked(sidekickId, economy = loadEconomy()) {
  if (!sidekickId) return false;
  return getLockedTrailSidekickIds(economy).has(sidekickId);
}

export function lockTrailSidekick(sidekickId, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  if (!sidekickId) return write(state);
  const used = new Set(state.dailyTrailSidekicks.usedIds);
  used.add(sidekickId);
  state.dailyTrailSidekicks = {
    dayKey: state.dailyTrailSidekicks.dayKey,
    usedIds: [...used],
  };
  return write(state);
}

export function getTrailUnlockedBossItems(economy = loadEconomy()) {
  return [...normalizeUnlocks(economy.unlocks).trailBossItems];
}

export function getTrailUnlockedEvents(economy = loadEconomy()) {
  return [...normalizeUnlocks(economy.unlocks).trailEvents];
}

export function grantTrailEvent(eventId, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const owned = new Set(state.unlocks.trailEvents);
  if (!owned.has(eventId)) {
    owned.add(eventId);
    state.unlocks.trailEvents = [...owned];
    return write(state);
  }
  return state;
}

function trailUnlockItems(entry) {
  if (!entry) return [];
  if (Array.isArray(entry.items) && entry.items.length) return entry.items;
  if (entry.item) return [entry.item];
  return [];
}

function isTrailMetaUnlockOwned(entry, unlocks) {
  if (!entry?.kind) return false;
  if (entry.kind === 'stormResist') return unlocks.trailStormResist >= entry.value;
  if (entry.kind === 'fightResist') return unlocks.trailFightResist >= entry.value;
  if (entry.kind === 'dailyTrailRuns') return unlocks.dailyTrailRuns >= entry.value;
  if (entry.kind === 'survivorPayout') return unlocks.trailSurvivorPayout >= entry.value;
  if (entry.kind === 'fallenPayout') return unlocks.trailFallenPayout >= entry.value;
  if (entry.kind === 'trailEvent') return unlocks.trailEvents.includes(entry.eventId);
  if (entry.kind === 'forFun') return !!unlocks.trailForFun;
  return false;
}

export function hasTrailForFun(economy = loadEconomy()) {
  return !!normalizeUnlocks(economy.unlocks).trailForFun;
}

export function isTrailShopUnlockOwned(unlockId, economy = loadEconomy()) {
  const entry = TRAIL_SHOP_UNLOCKS[unlockId];
  if (!entry) return false;
  const unlocks = normalizeUnlocks(economy.unlocks);
  if (entry.kind) return isTrailMetaUnlockOwned(entry, unlocks);
  const owned = new Set(getTrailUnlockedBossItems(economy));
  const items = trailUnlockItems(entry);
  if (!items.length) return false;
  return items.every((item) => owned.has(item));
}

export function isTrailShopUnlockAvailable(unlockId, economy = loadEconomy()) {
  const entry = TRAIL_SHOP_UNLOCKS[unlockId];
  if (!entry) return false;
  if (isTrailShopUnlockOwned(unlockId, economy)) return false;
  if (entry.requires && !isTrailShopUnlockOwned(entry.requires, economy)) return false;
  return true;
}

export function buyTrailShopUnlock(unlockId, economy = loadEconomy()) {
  const state = withFreshMeta(economy);
  const entry = TRAIL_SHOP_UNLOCKS[unlockId];
  if (!entry) return { ok: false, reason: 'Unknown Trail shop item.', economy: state };
  if (isTrailShopUnlockOwned(unlockId, state)) {
    return { ok: false, reason: 'Already unlocked.', economy: state };
  }
  if (entry.requires && !isTrailShopUnlockOwned(entry.requires, state)) {
    const needed = TRAIL_SHOP_UNLOCKS[entry.requires]?.label || 'the previous upgrade';
    return { ok: false, reason: `Buy ${needed} first.`, economy: state };
  }
  if (state.points < entry.cost) {
    return { ok: false, reason: 'Not enough weebucks.', economy: state };
  }
  state.points -= entry.cost;
  if (entry.kind === 'stormResist') {
    state.unlocks.trailStormResist = entry.value;
  } else if (entry.kind === 'fightResist') {
    state.unlocks.trailFightResist = entry.value;
  } else if (entry.kind === 'dailyTrailRuns') {
    state.unlocks.dailyTrailRuns = entry.value;
  } else if (entry.kind === 'survivorPayout') {
    state.unlocks.trailSurvivorPayout = entry.value;
  } else if (entry.kind === 'fallenPayout') {
    state.unlocks.trailFallenPayout = entry.value;
  } else if (entry.kind === 'trailEvent') {
    const owned = new Set(state.unlocks.trailEvents);
    owned.add(entry.eventId);
    state.unlocks.trailEvents = [...owned];
  } else if (entry.kind === 'forFun') {
    state.unlocks.trailForFun = true;
  } else {
    const items = trailUnlockItems(entry);
    if (!items.length) return { ok: false, reason: 'Unknown Trail shop item.', economy: state };
    const owned = new Set(state.unlocks.trailBossItems);
    for (const item of items) owned.add(item);
    state.unlocks.trailBossItems = [...owned];
  }
  return { ok: true, economy: write(state) };
}

export function settleTrailPayout(
  { survivors = 0, fallen = 0, bonusWeebucks = 0, hardMode = false },
  economy = loadEconomy(),
) {
  const mult = hardMode ? HARD_MODE_PAYOUT_MULT : 1;
  const survivorPay = getTrailSurvivorPayout(economy) * mult;
  const fallenPay = getTrailFallenPayout(economy) * mult;
  const bonus = Math.max(0, Math.floor(Number(bonusWeebucks) || 0)) * mult;
  const amount =
    Math.max(0, survivors) * survivorPay + Math.max(0, fallen) * fallenPay + bonus;
  return { amount, economy: addPoints(amount, economy), survivorPay, fallenPay, bonusWeebucks: bonus };
}
