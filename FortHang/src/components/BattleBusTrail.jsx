import { useEffect, useMemo, useRef, useState } from 'react';
import { START_PLAYERS, STATUS } from '../battleBus/constants';
import { playTrailMatch } from '../battleBus/engine';
import { noteTrailResult } from '../utils/achievements';
import { hasAchievement } from '../utils/achievementStore';
import {
  TRAIL_FALLEN_XP,
  TRAIL_SURVIVOR_XP,
  canStartTrailRun,
  getDailyTrailRunsRemaining,
  getLockedTrailSidekickIds,
  getLockedTrailSkinIds,
  getTrailFightResist,
  getTrailStormResist,
  getTrailUnlockedBossItems,
  getTrailUnlockedEvents,
  getSidekickRarity,
  hasTrailForFun,
  sidekickAsEntrant,
  lockTrailSidekick,
  lockTrailSkins,
  settleTrailPayout,
  spendTrailRun,
} from '../utils/economy';
import { grantRandomLoadingScreen } from '../utils/loadingScreens';
import { getOutfitIconFallbackSrc, getOutfitIconSrc } from '../utils/outfits';
import { groupOutfitsBySeason, sortOutfitsByNumber } from '../utils/seasonSort';
import { groupOutfitsBySeries } from '../utils/seriesSort';
import {
  awardXpAmounts,
  getSkinLevel,
  levelFromXp,
  xpProgress,
  getTrailFightDamageResist,
  getTrailDamageMultiplier,
  getTrailStartHp,
  getTrailStormDamageResist,
  skinLevelFrameClass,
  sortOutfitsByLevel,
} from '../utils/skinLevels';
import { bindPageAudio, releasePageAudio, setMenuMusicBlocked } from '../audio/menuMusic';
import '../fortSort/FortSort.css';

const TRAIL_MUSIC_URL = `${import.meta.env.BASE_URL}audio/Steel_Saddle_Pursuit.mp3`;

const SELECT_SORT = {
  NUMBER: 'number',
  SEASON: 'season',
  SERIES: 'series',
  LEVEL: 'level',
};

const STORM_STATUS_CLASS = {
  [STATUS[0]]: 'is-in-zone',
  [STATUS[1]]: 'is-edge-zone',
  [STATUS[2]]: 'is-in-storm',
  [STATUS[3]]: 'is-deep-storm',
};

const STORM_STATUS_PHRASES = Object.values(STATUS).sort((a, b) => b.length - a.length);

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Match outfit and sidekick names as whole names. "Storm" stays plain in storm sentences. */
function buildSkinNamePattern(outfits, sidekicks) {
  const names = new Set();
  for (const entry of [...(outfits || []), ...(sidekicks || [])]) {
    const name = String(entry?.name || '').trim();
    if (name.length >= 2) names.add(name);
  }
  names.delete('Storm');
  const parts = [...names].sort((a, b) => b.length - a.length).map(escapeRegExp);
  parts.push(String.raw`(?<![Tt]he )(?<!Faster )Storm(?! damage)(?!:)`);
  return new RegExp(`(?<![\\p{L}\\p{N}])(?:${parts.join('|')})(?![\\p{L}\\p{N}])`, 'gu');
}

function highlightSkinNames(text, pattern) {
  if (!pattern || !text) return text ? [text] : [];
  pattern.lastIndex = 0;
  const nodes = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(pattern)) {
    const index = match.index ?? 0;
    if (index > last) nodes.push(text.slice(last, index));
    nodes.push(
      <strong key={`skin-${key}-${index}`} className="trail-skin-name">
        {match[0]}
      </strong>,
    );
    key += 1;
    last = index + match[0].length;
  }
  if (!nodes.length) return [text];
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

/** Colorize zone labels and bold skin names inside Trail log lines. */
function formatTrailLogLine(line, skinNamePattern) {
  const text = String(line ?? '');
  if (!text) return text;
  const nodes = [];
  let remaining = text;
  let key = 0;
  while (remaining.length) {
    let earliest = -1;
    let match = null;
    for (const phrase of STORM_STATUS_PHRASES) {
      const idx = remaining.indexOf(phrase);
      if (idx >= 0 && (earliest < 0 || idx < earliest)) {
        earliest = idx;
        match = phrase;
      }
    }
    if (!match) {
      nodes.push(...highlightSkinNames(remaining, skinNamePattern));
      break;
    }
    if (earliest > 0) nodes.push(...highlightSkinNames(remaining.slice(0, earliest), skinNamePattern));
    nodes.push(
      <span key={`storm-${key}`} className={`trail-storm-status ${STORM_STATUS_CLASS[match]}`}>
        {match}
      </span>,
    );
    key += 1;
    remaining = remaining.slice(earliest + match.length);
  }
  return nodes;
}

function TrailXpBars({ result, outfits }) {
  const awards = result?.squadXp || [];
  if (!awards.length) {
    return <p className="hint">For Fun runs do not award skin XP.</p>;
  }
  const outfitsById = new Map(outfits.map((outfit) => [outfit.id, outfit]));
  const levels = result.levelsAfter || {};
  return (
    <ol className="placements-list trail-xp-list">
      {awards.map(({ id, earned }) => {
        const outfit = outfitsById.get(id);
        const progress = xpProgress(levels, id);
        const prevLevel = earned > 0 ? levelFromXp(Math.max(0, progress.xp - earned)) : progress.level;
        const leveledUp = earned > 0 && progress.level > prevLevel;
        const maxed = progress.next == null;
        const fill = maxed
          ? 100
          : Math.max(0, Math.min(100, (progress.intoLevel / progress.needed) * 100));
        return (
          <li key={id} className="placement-row">
            <span className="placement-skin">
              <SkinThumb outfit={outfit} />
              <span className="placement-skin-body">
                <span className="placement-skin-top">
                  <span className="placement-skin-name">{outfit?.name ?? id}</span>
                  {earned > 0 ? <span className="placement-level">Lv {progress.level}</span> : null}
                  {leveledUp ? <span className="level-up-sign">Level up!</span> : null}
                </span>
                {earned > 0 ? (
                  <>
                    <span
                      className="xp-bar"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={maxed ? progress.xp : progress.needed}
                      aria-valuenow={maxed ? progress.xp : progress.intoLevel}
                      aria-label={maxed ? `Level ${progress.level}, max level` : `Level ${progress.level}`}
                    >
                      <span className="xp-bar-fill" style={{ width: `${fill}%` }} />
                    </span>
                    <span className="placement-xp-line">
                      <span className="placement-xp">+{earned} XP</span>
                      <span className="placement-xp-progress">
                        {maxed ? 'Max' : `${progress.intoLevel} / ${progress.needed}`}
                      </span>
                    </span>
                  </>
                ) : null}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function SkinThumb({ outfit }) {
  if (!outfit) return <div className="icon-placeholder">?</div>;
  const src = getOutfitIconSrc(outfit);
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={(event) => {
        const fallback = getOutfitIconFallbackSrc(outfit);
        if (fallback && event.currentTarget.src !== fallback) {
          event.currentTarget.src = fallback;
        }
      }}
    />
  );
}

function EventIconImg({ outfit, iconUrls = [], alt = '', fallback = null }) {
  const [urlIndex, setUrlIndex] = useState(0);
  if (outfit) {
    return <SkinThumb outfit={outfit} />;
  }
  const src = iconUrls[urlIndex];
  if (!src) return fallback;
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => {
        setUrlIndex((current) => current + 1);
      }}
    />
  );
}

const LOG_LINE_MS = 2000;

function ChunkBar({ hp, maxHp, chunks }) {
  const count = Math.max(1, chunks || 1);
  const size = maxHp > 0 ? maxHp / count : 1;
  return (
    <div className="trail-chunk-bar" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => {
        const start = index * size;
        const fill = Math.max(0, Math.min(100, ((hp - start) / size) * 100));
        return (
          <span key={index} className="trail-chunk">
            <span style={{ width: `${fill}%` }} />
          </span>
        );
      })}
    </div>
  );
}

function ThirdPartyPanel({ visual, discoveredIds }) {
  const ownedIds = discoveredIds instanceof Set ? discoveredIds : new Set(discoveredIds || []);
  const labelFor = (member) => {
    if (member?.id && ownedIds.has(member.id)) return member.name || '???';
    return '???';
  };
  return (
    <div className="trail-event-panel kind-third-party" aria-label="Third party fight">
      <p className="trail-event-caption">{visual.caption}</p>
      <div className="trail-tp">
        {(visual.sides || []).map((side) => (
          <section key={side.key} className={`trail-tp-side is-${side.key}`}>
            <p className="trail-tp-label">{side.label}</p>
            <p className="trail-tp-meta">
              {side.typeHidden ? 'Type: ???' : side.enemyType}
              {side.dancingRounds > 0 ? ` · Dancing (${side.dancingRounds})` : ''}
            </p>
            {side.typeHidden && side.readHint ? (
              <p className="trail-read-hint">Read: {side.readHint}</p>
            ) : null}
            <div className="trail-tp-grid">
              {Array.from({ length: 4 }, (_, index) => {
                const member = side.members?.[index];
                if (!member) {
                  return <div key={`empty-${index}`} className="trail-tp-slot is-empty" />;
                }
                const name = labelFor(member);
                return (
                  <div
                    key={member.id || `${side.key}-${index}`}
                    className={`trail-tp-slot ${member.alive ? '' : 'is-dead'}`}
                  >
                    <EventIconImg outfit={member.outfit} alt={name} />
                    {!member.alive ? <span className="trail-squad-x" aria-hidden="true" /> : null}
                    <span className="trail-tp-name">{name}</span>
                  </div>
                );
              })}
            </div>
            <ChunkBar hp={side.hp} maxHp={side.maxHp} chunks={side.chunks || side.members?.length || 1} />
            <p className="trail-tp-hp">
              {side.hp}/{side.maxHp} · {side.members?.filter((member) => member.alive).length || 0} alive
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}

function EventVisualPanel({ visual, discoveredIds }) {
  if (!visual) return null;
  if (visual.kind === 'third-party') {
    return <ThirdPartyPanel visual={visual} discoveredIds={discoveredIds} />;
  }

  const ownedIds = discoveredIds instanceof Set ? discoveredIds : new Set(discoveredIds || []);
  const outfitLabel = (outfit) => {
    if (!outfit) return '???';
    // Squad/member events always show real names; encounter NPCs hide undiscovered names.
    if (visual.kind === 'member' || visual.kind === 'death') return outfit.name || '???';
    if (outfit.id && ownedIds.has(outfit.id)) return outfit.name;
    return '???';
  };

  const outfits = visual.outfits || [];
  const memberStates = visual.members || [];
  const isItem = visual.kind === 'item';
  const isEnemy = visual.kind === 'enemy';
  const isDeath = visual.kind === 'death' || visual.crossedOut;
  const deathCards = isDeath
    ? [
        ...(visual.killerOutfit
          ? [{ key: `killer-${visual.killerOutfit.id || visual.killerOutfit.name}`, outfit: visual.killerOutfit, dead: false, killer: true }]
          : []),
        {
          key: `victim-${visual.victimOutfit?.id || visual.memberName || 'squad'}`,
          outfit: visual.victimOutfit || null,
          name: visual.memberName,
          dead: true,
          killer: false,
        },
      ]
    : null;
  const showIcons = outfits.length > 0 || (isItem && visual.iconUrls?.length);
  const hpHidden = Boolean(visual.hpHidden);
  const chunks = Math.max(1, visual.chunks || memberStates.length || outfits.length || 1);
  const enemyAlive =
    memberStates.length > 0
      ? memberStates.filter((member) => member.alive).length
      : null;

  return (
    <div
      className={`trail-event-panel kind-${visual.kind || 'skins'} ${isDeath ? 'is-death' : ''}`}
      aria-label="Event images"
    >
      <p className="trail-event-caption">{visual.caption}</p>
      {isEnemy ? (
        <div className={`trail-enemy-hud ${hpHidden ? 'is-hp-hidden' : ''}`}>
          <div className="trail-enemy-meta">
            <strong>
              {visual.enemyLabel || 'Enemy'}
              {visual.typeHidden ? ' · Type: ???' : ''}
            </strong>
            {visual.dancingRounds > 0 ? (
              <span className="trail-dance-tag">Dancing ({visual.dancingRounds})</span>
            ) : null}
            <span>
              {hpHidden
                ? 'HP ???'
                : `${Math.max(0, visual.hp ?? 0)}/${visual.maxHp ?? 0}${
                    enemyAlive != null && chunks > 1 ? ` · ${enemyAlive}/${chunks} up` : ''
                  }`}
            </span>
          </div>
          {visual.typeHidden && visual.readHint ? (
            <p className="trail-read-hint">Read: {visual.readHint}</p>
          ) : null}
          {!hpHidden ? (
            <ChunkBar hp={visual.hp ?? 0} maxHp={visual.maxHp ?? 0} chunks={chunks} />
          ) : (
            <p className="trail-enemy-unknown">Ambush them (or get ambushed) to reveal HP</p>
          )}
        </div>
      ) : null}
      <div
        className={`trail-event-grid count-${Math.min(
          4,
          Math.max(1, deathCards?.length || outfits.length || (isItem ? 1 : 0)),
        )}`}
      >
        {deathCards
          ? deathCards.map((card) => {
              const label = card.outfit ? outfitLabel(card.outfit) : card.name || '???';
              return (
                <div
                  key={card.key}
                  className={`trail-event-card ${card.dead ? 'is-crossed' : ''} ${
                    card.killer ? 'is-killer' : ''
                  }`}
                >
                  <div className="trail-event-art">
                    <EventIconImg
                      outfit={card.outfit}
                      alt={label}
                      fallback={<div className="icon-placeholder">{card.dead ? 'X' : '?'}</div>}
                    />
                    {card.dead ? <span className="trail-squad-x" aria-hidden="true" /> : null}
                  </div>
                  <p className="trail-event-name">{card.killer ? `Killer · ${label}` : label}</p>
                </div>
              );
            })
          : null}
        {!deathCards
          ? outfits.map((outfit, index) => {
          const label = outfitLabel(outfit);
          const member = memberStates[index];
          const deadMember = isDeath
            ? index === outfits.length - 1
            : member
              ? !member.alive
              : false;
          const isKillerCard = isDeath && outfits.length > 1 && index === 0;
          return (
          <div
            key={outfit.id || outfit.name || index}
            className={`trail-event-card ${deadMember ? 'is-crossed' : ''} ${
              isKillerCard ? 'is-killer' : ''
            }`}
          >
            <div className="trail-event-art">
              <EventIconImg key={outfit.id || outfit.name || index} outfit={outfit} alt={label} />
              {deadMember ? <span className="trail-squad-x" aria-hidden="true" /> : null}
            </div>
            <p className="trail-event-name">{isKillerCard ? `Killer · ${label}` : label}</p>
          </div>
          );
        })
          : null}
        {isItem ? (
          <div className="trail-event-card is-item">
            <div className="trail-event-art">
              <EventIconImg
                key={visual.itemName || 'item'}
                iconUrls={visual.iconUrls || []}
                alt={visual.itemName || ''}
                fallback={
                  <div className="trail-item-fallback">
                    <span>{visual.rarity || 'Loot'}</span>
                    <strong>{visual.itemName}</strong>
                  </div>
                }
              />
            </div>
            <p className="trail-event-name">{visual.itemName}</p>
          </div>
        ) : null}
        {!deathCards && !showIcons && !isItem ? (
          <div className={`trail-event-card ${isDeath ? 'is-crossed' : ''}`}>
            <div className="trail-event-art">
              <div className="icon-placeholder">{isDeath ? 'X' : '?'}</div>
              {isDeath ? <span className="trail-squad-x" aria-hidden="true" /> : null}
            </div>
            <p className="trail-event-name">{visual.memberName || visual.enemyLabel || ''}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function SquadStatusBar({ members }) {
  return (
    <div className="trail-squad-bar" aria-label="Squad status">
      {members.map((member) => {
        const maxHp = Math.max(1, member.maxHp ?? 100);
        const hp = Math.max(0, Math.min(maxHp, member.hp ?? 0));
        const shield = Math.max(0, Math.min(100, member.shield ?? 0));
        const hpPct = Math.round((hp / maxHp) * 100);
        const empty = member.empty;
        const dead = !empty && !member.alive;
        return (
          <div
            key={member.key}
            className={`trail-squad-member ${empty ? 'is-empty' : ''} ${dead ? 'is-fallen' : ''} ${
              member.sidekick ? 'is-sidekick' : ''
            }`}
          >
            <div className="trail-squad-icons">
              <div className="trail-squad-icon">
                {member.outfit || member.sidekickOutfit ? (
                  <SkinThumb outfit={member.outfit || member.sidekickOutfit} />
                ) : (
                  <div className="icon-placeholder">{member.sidekick ? 'S' : '?'}</div>
                )}
                {member.leader ? (
                  <span className="trail-crown" title="Party leader" aria-label="Party leader">
                    👑
                  </span>
                ) : null}
                {dead ? <span className="trail-squad-x" aria-hidden="true" /> : null}
              </div>
            </div>
            <p className="trail-squad-name" title={member.name || ''}>
              {empty ? (member.sidekick ? 'Sidekick' : 'Skin') : member.name}
            </p>
            {!empty && !dead && (member.dancingRounds > 0 || member.afkTurns > 0 || member.lagRounds > 0) ? (
              <p className="trail-squad-statuses">
                {member.dancingRounds > 0 ? (
                  <span className="trail-squad-dance">💃 {member.dancingRounds}</span>
                ) : null}
                {member.afkTurns > 0 ? (
                  <span className="trail-squad-afk">💤 {member.afkTurns}</span>
                ) : null}
                {member.lagRounds > 0 ? (
                  <span className="trail-squad-lag">📶 {member.lagRounds}</span>
                ) : null}
              </p>
            ) : null}
            <div className="trail-bars" aria-hidden={empty}>
              {!empty && !dead && shield > 0 ? (
                <div className="trail-bar trail-bar-shield">
                  <span style={{ width: `${shield}%` }} />
                </div>
              ) : null}
              <div className="trail-bar trail-bar-hp">
                <span style={{ width: `${empty ? 0 : hpPct}%` }} />
              </div>
            </div>
            <p
              className="trail-squad-nums"
              aria-label={empty || dead ? undefined : `${hp} health, ${shield} shield`}
            >
              {empty ? '—' : dead ? 'OUT' : shield > 0 ? `${hp} ♥ · ${shield} 🛡` : `${hp} ♥`}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function buildSelectMembers({ partyIds, sidekickId, outfits, sidekicks, skinLevels }) {
  const slots = [0, 1, 2, 3].map((index) => {
    const id = partyIds[index];
    const outfit = id ? outfits.find((entry) => entry.id === id) : null;
    const maxHp = outfit ? getTrailStartHp(skinLevels, outfit.id) : 0;
    return {
      key: id || `slot-${index}`,
      empty: !outfit,
      name: outfit?.name || '',
      outfit,
      sidekick: false,
      hp: maxHp,
      maxHp: maxHp || 100,
      shield: 0,
      alive: Boolean(outfit),
      leader: index === 0 && Boolean(outfit),
    };
  });
  const sidekick = sidekickId ? sidekicks.find((entry) => entry.id === sidekickId) : null;
  slots.push({
    key: sidekick?.id || 'sidekick-slot',
    empty: !sidekick,
    name: sidekick?.name || '',
    sidekickOutfit: sidekick,
    sidekick: true,
    hp: sidekick ? 100 : 0,
    maxHp: 100,
    shield: 0,
    alive: Boolean(sidekick),
  });
  return slots;
}

export default function BattleBusTrail({
  outfits,
  guessedSkinIds,
  sidekicks,
  economy,
  onEconomyChange,
  skinLevels,
  onSkinLevelsChange,
  loadingScreens = [],
  onOwnedLoadingScreensChange = null,
  onBack,
}) {
  const discovered = useMemo(
    () => sortOutfitsByNumber(outfits.filter((outfit) => guessedSkinIds.includes(outfit.id))),
    [outfits, guessedSkinIds],
  );
  const skinNamePattern = useMemo(
    () => buildSkinNamePattern(outfits, sidekicks),
    [outfits, sidekicks],
  );
  const ownedSidekicks = useMemo(() => {
    const counts = new Map();
    for (const id of economy.ownedSidekickIds || []) {
      counts.set(id, (counts.get(id) || 0) + 1);
    }
    return sidekicks.filter((sidekick) => counts.has(sidekick.id));
  }, [sidekicks, economy.ownedSidekickIds]);
  const sidekickSquadsUnlocked = hasAchievement('sidekicks-50');
  const knowsId = (id) =>
    guessedSkinIds.includes(id) ||
    (sidekickSquadsUnlocked && (economy.ownedSidekickIds || []).includes(id));
  const encounterKnownIds = useMemo(() => {
    const ids = [...guessedSkinIds];
    if (sidekickSquadsUnlocked) ids.push(...(economy.ownedSidekickIds || []));
    return ids;
  }, [guessedSkinIds, economy.ownedSidekickIds, sidekickSquadsUnlocked]);

  const [screen, setScreen] = useState('select'); // select | forFunSelect | play | result
  const [forFunMode, setForFunMode] = useState(false);
  const [hardMode, setHardMode] = useState(false);
  const [partyIds, setPartyIds] = useState([]);
  const [sidekickId, setSidekickId] = useState(null);
  const [search, setSearch] = useState('');
  const [selectSort, setSelectSort] = useState(SELECT_SORT.NUMBER);
  const [logLines, setLogLines] = useState([]);
  const [choices, setChoices] = useState(null);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [liveSquad, setLiveSquad] = useState(null);
  const [playersLeft, setPlayersLeft] = useState(null);
  const [eventVisual, setEventVisual] = useState(null);
  const [codex, setCodex] = useState({ items: [], squads: [] });
  const [fieldMenu, setFieldMenu] = useState(null);
  const chooseRef = useRef(null);
  const logEndRef = useRef(null);
  const outfitByNameRef = useRef(new Map());
  const pendingLogRef = useRef([]);
  const logTimerRef = useRef(null);
  const logWaitersRef = useRef([]);
  const forfeitedRef = useRef(false);
  const runActiveRef = useRef(false);
  const musicRef = useRef(null);

  const playTrailMusic = () => {
    let audio = musicRef.current;
    if (!audio) {
      audio = bindPageAudio(new Audio(TRAIL_MUSIC_URL));
      audio.loop = true;
      audio.volume = 0.55;
      musicRef.current = audio;
    }
    const pending = audio.play();
    if (pending?.catch) pending.catch(() => {});
  };

  const stopTrailMusic = () => {
    const audio = musicRef.current;
    if (!audio) return;
    releasePageAudio(audio);
    audio.currentTime = 0;
  };

  useEffect(() => {
    if (screen === 'play') {
      setMenuMusicBlocked('trail', true);
      playTrailMusic();
    } else {
      stopTrailMusic();
      setMenuMusicBlocked('trail', false);
    }
  }, [screen]);

  useEffect(
    () => () => {
      setMenuMusicBlocked('trail', false);
      releasePageAudio(musicRef.current);
      musicRef.current = null;
    },
    [],
  );

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ block: 'end' });
  }, [logLines, choices]);

  useEffect(
    () => () => {
      if (logTimerRef.current) {
        clearTimeout(logTimerRef.current);
        logTimerRef.current = null;
      }
    },
    [],
  );

  const flushLogWaiters = () => {
    if (pendingLogRef.current.length || logTimerRef.current) return;
    const waiters = logWaitersRef.current;
    logWaitersRef.current = [];
    for (const resolve of waiters) resolve();
  };

  const pumpLogQueue = () => {
    if (logTimerRef.current || forfeitedRef.current) return;
    const releaseNext = () => {
      if (forfeitedRef.current) {
        logTimerRef.current = null;
        pendingLogRef.current = [];
        flushLogWaiters();
        return;
      }
      if (!pendingLogRef.current.length) {
        logTimerRef.current = null;
        flushLogWaiters();
        return;
      }
      const next = pendingLogRef.current.shift();
      setLogLines((current) => [...current, next]);
      if (pendingLogRef.current.length) {
        logTimerRef.current = setTimeout(releaseNext, LOG_LINE_MS);
      } else {
        logTimerRef.current = null;
        flushLogWaiters();
      }
    };
    releaseNext();
  };

  const enqueueLog = (line) => {
    if (forfeitedRef.current) return;
    pendingLogRef.current.push(String(line));
    pumpLogQueue();
  };

  const waitForLogDrain = () =>
    new Promise((resolve) => {
      if (!pendingLogRef.current.length && !logTimerRef.current) {
        resolve();
        return;
      }
      logWaitersRef.current.push(resolve);
    });

  const clearPlayLog = () => {
    pendingLogRef.current = [];
    if (logTimerRef.current) {
      clearTimeout(logTimerRef.current);
      logTimerRef.current = null;
    }
    setLogLines([]);
    flushLogWaiters();
  };

  const visibleSkins = useMemo(() => {
    const query = search.trim().toLowerCase();
    return discovered.filter((outfit) => {
      if (!query) return true;
      return String(outfit.name || '')
        .toLowerCase()
        .includes(query);
    });
  }, [discovered, search]);

  const seasonSections = useMemo(() => groupOutfitsBySeason(visibleSkins), [visibleSkins]);
  const seriesSections = useMemo(() => groupOutfitsBySeries(visibleSkins), [visibleSkins]);
  const levelSorted = useMemo(
    () => sortOutfitsByLevel(visibleSkins, skinLevels),
    [visibleSkins, skinLevels],
  );

  const selectMembers = useMemo(
    () =>
      buildSelectMembers({
        partyIds,
        sidekickId,
        outfits,
        sidekicks: ownedSidekicks,
        skinLevels,
      }),
    [partyIds, sidekickId, outfits, ownedSidekicks, skinLevels],
  );

  const playMembers = useMemo(() => {
    if (!liveSquad?.length) return selectMembers;
    const members = liveSquad.map((member, index) => {
      const outfit =
        outfitByNameRef.current.get(member.name) ||
        (member.sidekick
          ? ownedSidekicks.find((entry) => entry.name === member.name)
          : outfits.find((entry) => entry.name === member.name));
      return {
        key: `${member.name}-${index}`,
        empty: false,
        name: member.name,
        outfit: member.sidekick ? null : outfit,
        sidekickOutfit: member.sidekick ? outfit : null,
        sidekick: member.sidekick,
        hp: member.hp,
        maxHp: member.maxHp ?? 100,
        shield: member.shield,
        alive: member.alive,
        leader: Boolean(member.leader),
        afkTurns: member.afkTurns || 0,
        lagRounds: member.lagRounds || 0,
        dancingRounds: member.dancingRounds || 0,
      };
    });
    if (!members.some((member) => member.sidekick)) {
      members.push({
        key: 'sidekick-empty',
        empty: true,
        name: '',
        sidekick: true,
        hp: 0,
        maxHp: 100,
        shield: 0,
        alive: false,
      });
    }
    return members;
  }, [liveSquad, selectMembers, outfits, ownedSidekicks]);

  const isSelectScreen = screen === 'select' || screen === 'forFunSelect';
  const isForFunSelect = screen === 'forFunSelect';
  const headerMembers = isSelectScreen ? selectMembers : playMembers;
  const runsLeft = getDailyTrailRunsRemaining(economy);
  const lockedIds = useMemo(() => getLockedTrailSkinIds(economy), [economy]);
  const lockedSidekickIds = useMemo(() => getLockedTrailSidekickIds(economy), [economy]);
  const partyHasLocked = !isForFunSelect && partyIds.some((id) => lockedIds.has(id));
  const sidekickIsLocked =
    !isForFunSelect && sidekickId != null && lockedSidekickIds.has(sidekickId);

  const toggleParty = (id) => {
    if (busy) return;
    setPartyIds((current) => {
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= 4) return current;
      return [...current, id];
    });
  };

  const forFunUnlocked = hasTrailForFun(economy);
  const hardModeUnlocked = hasAchievement('trail-plays-100');

  const startRun = async ({ forFun = false } = {}) => {
    if (busy || partyIds.length !== 4) return;
    if (forFun && !hasTrailForFun(economy)) {
      window.alert('For Fun mode is locked. Unlock it in the Shop for 5000 weebucks.');
      return;
    }
    const runHardMode = hardMode && hardModeUnlocked;
    if (hardMode && !hardModeUnlocked) {
      window.alert('Hard Mode is locked. Play 100 games of Battle Bus Trail to unlock it.');
      return;
    }
    if (!forFun) {
      if (!canStartTrailRun(economy)) {
        window.alert('No Battle Bus Trail runs left today.');
        return;
      }
      if (partyIds.some((id) => lockedIds.has(id))) {
        window.alert('One of those skins is locked until 6:00 AM Central Time. Use For Fun, or pick other skins.');
        return;
      }
      if (sidekickId && lockedSidekickIds.has(sidekickId)) {
        window.alert(
          'That sidekick is resting until the next 6:00 AM Central reset. Pick another, or go without one.',
        );
        return;
      }
    }
    setForFunMode(forFun);

    const party = partyIds.map((id) => outfits.find((outfit) => outfit.id === id)).filter(Boolean);
    const sidekick = sidekickId ? sidekicks.find((entry) => entry.id === sidekickId) : null;
    if (party.length !== 4) {
      window.alert('Could not start — pick 4 skins.');
      return;
    }

    let runEconomy = economy;
    if (!forFun) {
      const spent = spendTrailRun(economy);
      onEconomyChange(spent.economy);
      if (!spent.ok) {
        window.alert(spent.reason);
        return;
      }
      runEconomy = lockTrailSkins(partyIds, spent.economy);
      if (sidekickId) {
        runEconomy = lockTrailSidekick(sidekickId, runEconomy);
      }
      onEconomyChange(runEconomy);
    }

    const nameMap = new Map();
    for (const outfit of party) nameMap.set(outfit.name, outfit);
    if (sidekick) nameMap.set(sidekick.name, sidekick);
    outfitByNameRef.current = nameMap;

    forfeitedRef.current = false;
    runActiveRef.current = true;
    setBusy(true);
    setScreen('play');
    setMenuMusicBlocked('trail', true);
    playTrailMusic();
    setResult(null);
    clearPlayLog();
    setChoices(null);
    setEventVisual(null);
    const startingHpByName = Object.fromEntries([
      ...party.map((outfit) => [outfit.name, getTrailStartHp(skinLevels, outfit.id)]),
      ...(sidekick ? [[sidekick.name, 100]] : []),
    ]);
    const fightResistByName = Object.fromEntries(
      party.map((outfit) => [
        outfit.name,
        getTrailFightDamageResist(getSkinLevel(skinLevels, outfit.id)),
      ]),
    );
    const damageMultByName = Object.fromEntries(
      party.map((outfit) => [
        outfit.name,
        getTrailDamageMultiplier(getSkinLevel(skinLevels, outfit.id)),
      ]),
    );
    const stormResistByName = Object.fromEntries(
      party.map((outfit) => [
        outfit.name,
        getTrailStormDamageResist(getSkinLevel(skinLevels, outfit.id)),
      ]),
    );
    setPlayersLeft(START_PLAYERS);
    setLiveSquad(
      [
        ...party.map((outfit) => ({
          name: outfit.name,
          sidekick: false,
          maxHp: startingHpByName[outfit.name],
        })),
        ...(sidekick ? [{ name: sidekick.name, sidekick: true, maxHp: 100 }] : []),
      ].map((entry) => ({
        ...entry,
        hp: entry.maxHp,
        shield: 0,
        alive: true,
        afkTurns: 0,
      })),
    );

    if (forFun) {
      enqueueLog('FOR FUN — no weebucks or skin XP this run.');
    }

    const log = (line) => {
      enqueueLog(line);
    };
    const choose = async (options) => {
      await waitForLogDrain();
      if (forfeitedRef.current) {
        const err = new Error('forfeited');
        err.code = 'forfeited';
        throw err;
      }
      return new Promise((resolve, reject) => {
        chooseRef.current = { resolve, reject };
        setChoices(options);
      });
    };

    try {
      const match = await playTrailMatch({
        partyNames: party.map((outfit) => outfit.name),
        sidekickName: sidekick?.name || null,
        sidekickOutfit: sidekick || null,
        sidekickRarity: sidekick ? getSidekickRarity(sidekick) : 'common',
        botOutfits: hasAchievement('sidekicks-50')
          ? sidekicks
              .map(sidekickAsEntrant)
              .filter(
                (outfit) => outfit.sidekickRarity === 'rare' || outfit.sidekickRarity === 'ultra',
              )
          : [],
        ownedSidekickIds: hasAchievement('sidekicks-50') ? economy.ownedSidekickIds || [] : [],
        // Full catalogue for encounter art — not limited to discovered/owned skins.
        outfits,
        discoveredSkinIds: guessedSkinIds,
        partyOutfits: party,
        startingHpByName,
        fightResistByName,
        damageMultByName,
        stormResistByName,
        stormResist: getTrailStormResist(runEconomy),
        fightResist: getTrailFightResist(runEconomy),
        unlockedBossItems: getTrailUnlockedBossItems(runEconomy),
        unlockedEvents: getTrailUnlockedEvents(runEconomy),
        forFun,
        hardMode: runHardMode,
        log,
        choose,
        onSquadUpdate: (update) => {
          if (forfeitedRef.current) return;
          setLiveSquad(update.members);
          setPlayersLeft(update.playersLeft);
        },
        onEventVisual: (visual) => {
          if (forfeitedRef.current) return;
          setEventVisual(visual);
        },
        onCodexUpdate: (update) => {
          if (forfeitedRef.current) return;
          setCodex(update || { items: [], squads: [] });
        },
      });

      if (forfeitedRef.current) return;

      await waitForLogDrain();

      const fallenCount = match.fallen.length;
      const survivorCount = match.survivors.length;

      if (forFun) {
        setResult({
          ...match,
          forFun: true,
          weebucks: 0,
          survivorCount,
          fallenCount,
          survivorPay: 0,
          fallenPay: 0,
          xpAwards: [],
        });
        setScreen('result');
        setEventVisual(null);
        setFieldMenu(null);
        noteTrailResult(match, { sidekicks });
        return;
      }

      const survivorNames = new Set(match.survivors);
      const payout = settleTrailPayout(
        {
          survivors: survivorCount,
          fallen: fallenCount,
          bonusWeebucks: match.bonusWeebucks || 0,
          hardMode: runHardMode,
        },
        runEconomy,
      );
      let economyAfter = payout.economy;
      let loadingScreen = null;
      if (match.won) {
        const grant = grantRandomLoadingScreen(loadingScreens);
        if (grant.ids) onOwnedLoadingScreensChange?.(grant.ids);
        loadingScreen = grant.screen;
      }
      onEconomyChange(economyAfter);

      const xpAwards = [];
      const squadXp = [];
      const xpMult = runHardMode ? 2 : 1;
      for (const outfit of party) {
        const survived = survivorNames.has(outfit.name);
        const amount = (survived ? TRAIL_SURVIVOR_XP : TRAIL_FALLEN_XP) * xpMult;
        xpAwards.push({ id: outfit.id, amount });
        squadXp.push({ id: outfit.id, earned: amount });
      }
      const xpResult = awardXpAmounts(skinLevels, xpAwards);
      onSkinLevelsChange?.(xpResult.levels);
      noteTrailResult(match, { sidekicks });
      if (loadingScreen) {
        window.dispatchEvent(
          new CustomEvent('forthang-loading-screen', {
            detail: {
              popup: {
                id: `loading-${loadingScreen.id}`,
                headline: `Loading screen unlocked - ${loadingScreen.name}`,
                icon: loadingScreen.icon,
              },
            },
          }),
        );
      }

      setResult({
        ...match,
        forFun: false,
        weebucks: payout.amount,
        survivorCount,
        fallenCount,
        survivorPay: payout.survivorPay,
        fallenPay: payout.fallenPay,
        bonusWeebucks: payout.bonusWeebucks || 0,
        loadingScreen,
        xpAwards,
        squadXp,
        levelsAfter: xpResult.levels,
      });
      setEventVisual(null);
      setFieldMenu(null);
      setScreen('result');
    } catch (error) {
      if (error?.code === 'forfeited' || forfeitedRef.current) {
        // abandoned — no payout
      } else {
        enqueueLog(`Something went wrong: ${error.message || error}`);
        await waitForLogDrain();
      }
      setScreen(forFun || forFunMode ? 'forFunSelect' : 'select');
      setLiveSquad(null);
      setPlayersLeft(null);
      setEventVisual(null);
      clearPlayLog();
    } finally {
      runActiveRef.current = false;
      setChoices(null);
      chooseRef.current = null;
      setBusy(false);
    }
  };

  const pickChoice = (option) => {
    const pending = chooseRef.current;
    if (!pending) return;
    chooseRef.current = null;
    setChoices(null);
    clearPlayLog();
    setEventVisual(null);
    pending.resolve(option);
  };

  const forfeitRun = () => {
    if (!runActiveRef.current || screen !== 'play') return;
    const ok = window.confirm('Forfeit this Battle Bus Trail run and return to squad select?');
    if (!ok) return;
    forfeitedRef.current = true;
    pendingLogRef.current = [];
    if (logTimerRef.current) {
      clearTimeout(logTimerRef.current);
      logTimerRef.current = null;
    }
    flushLogWaiters();
    const pending = chooseRef.current;
    chooseRef.current = null;
    setChoices(null);
    setEventVisual(null);
    clearPlayLog();
    if (pending?.reject) {
      const err = new Error('forfeited');
      err.code = 'forfeited';
      pending.reject(err);
    } else {
      setScreen(forFunMode ? 'forFunSelect' : 'select');
      setLiveSquad(null);
      setPlayersLeft(null);
      setBusy(false);
      runActiveRef.current = false;
    }
  };

  const backToSelect = () => {
    const preferForFun = (forFunMode || result?.forFun) && hasTrailForFun(economy);
    setScreen(preferForFun ? 'forFunSelect' : 'select');
    if (!preferForFun) setForFunMode(false);
    setPartyIds([]);
    setSidekickId(null);
    setLiveSquad(null);
    setPlayersLeft(null);
    setEventVisual(null);
    setResult(null);
    clearPlayLog();
  };

  const openForFunSelect = () => {
    if (!hasTrailForFun(economy)) {
      window.alert('For Fun mode is locked. Unlock it in the Shop for 5000 weebucks.');
      return;
    }
    setForFunMode(true);
    setScreen('forFunSelect');
  };

  const openRankedSelect = () => {
    setForFunMode(false);
    setScreen('select');
    setSidekickId((current) =>
      current && getLockedTrailSidekickIds(economy).has(current) ? null : current,
    );
  };

  const renderSkinPick = (outfit) => {
    const selected = partyIds.includes(outfit.id);
    const locked = !isForFunSelect && lockedIds.has(outfit.id);
    const level = getSkinLevel(skinLevels, outfit.id);
    return (
      <button
        key={outfit.id}
        type="button"
        className={`catalogue-card fort-sort-pick revealed ${skinLevelFrameClass(level)} ${
          selected ? 'is-selected' : ''
        } ${locked ? 'is-locked' : ''}`}
        onClick={() => toggleParty(outfit.id)}
        disabled={partyIds.length >= 4 && !selected}
      >
        <span className="catalogue-number">{outfit.number}.</span>
        <div className="catalogue-image-wrap">
          <SkinThumb outfit={outfit} />
        </div>
        <p className="catalogue-name">{outfit.name}</p>
        <p className="skin-level-badge">{level}</p>
        <span className="fort-sort-check" aria-hidden="true">
          {locked ? '🔒' : selected ? '✓' : ''}
        </span>
      </button>
    );
  };

  const renderPickGrid = (skins) => (
    <div className="catalogue-grid fort-sort-select-grid">{skins.map(renderSkinPick)}</div>
  );

  const renderSections = (sections) => (
    <div className="fort-sort-select-sections">
      {sections.map((section) => (
        <section key={section.key} className="fort-sort-select-section">
          <h2 className="fort-sort-section-heading">
            {section.label} ({section.outfits.length})
          </h2>
          {renderPickGrid(section.outfits)}
        </section>
      ))}
    </div>
  );

  if (screen === 'play' || screen === 'result') {
    return (
      <div className={`fort-sort fort-sort-screen trail-screen ${screen === 'play' ? 'is-playing' : 'is-result'}`}>
        <header className="catalogue-header trail-header">
          <div className="trail-header-top">
            <div className="trail-header-titles">
              <h1 className={forFunMode ? 'is-for-fun' : undefined}>
                {forFunMode ? 'Battle Bus Trail · For Fun' : 'Battle Bus Trail'}
                {hardMode && hardModeUnlocked ? ' · Hard Mode' : ''}
              </h1>
              {playersLeft != null ? (
                <p className="trail-players-left">Players Remaining: {playersLeft}</p>
              ) : null}
            </div>
            {screen === 'play' ? (
              <div className="trail-header-actions">
                <button
                  type="button"
                  className="trail-menu-button"
                  onClick={() => setFieldMenu((current) => (current ? null : 'inventory'))}
                >
                  Pack
                </button>
                <button type="button" className="trail-forfeit-button" onClick={forfeitRun}>
                  Forfeit run
                </button>
              </div>
            ) : null}
          </div>
          <SquadStatusBar members={headerMembers} />
        </header>
        {screen === 'play' ? (
          <EventVisualPanel visual={eventVisual} discoveredIds={encounterKnownIds} />
        ) : null}
        {fieldMenu && (screen === 'play' || screen === 'result') ? (
          <div className="trail-field-menu" role="dialog" aria-label={screen === 'result' ? 'Results' : 'Pack'}>
            <div className="trail-field-tabs">
              <button
                type="button"
                className={fieldMenu === 'inventory' ? 'is-active' : ''}
                onClick={() => setFieldMenu('inventory')}
              >
                Inventory
              </button>
              <button
                type="button"
                className={fieldMenu === 'players' ? 'is-active' : ''}
                onClick={() => setFieldMenu('players')}
              >
                Players
              </button>
              {screen === 'result' ? (
                <button
                  type="button"
                  className={fieldMenu === 'xp' ? 'is-active' : ''}
                  onClick={() => setFieldMenu('xp')}
                >
                  XP
                </button>
              ) : null}
              <button type="button" className="trail-field-close" onClick={() => setFieldMenu(null)}>
                Close
              </button>
            </div>
            {fieldMenu === 'inventory' ? (
              <div className="trail-field-body">
                {codex.items?.length ? (
                  <div className="trail-pack-grid">
                    {codex.items.map((item) => (
                      <div key={item.name} className="trail-pack-card">
                        <EventIconImg
                          iconUrls={item.iconUrls || []}
                          alt={item.name}
                          fallback={
                            <div className="trail-item-fallback">
                              <strong>{item.name}</strong>
                            </div>
                          }
                        />
                        <p>
                          {item.name} ×{item.count}
                          {item.usesLeft != null ? ` · ${item.usesLeft} uses` : ''}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="hint">Your pack is empty.</p>
                )}
              </div>
            ) : fieldMenu === 'xp' ? (
              <div className="trail-field-body is-xp">
                <TrailXpBars result={result} outfits={outfits} />
              </div>
            ) : (
              <div className="trail-field-body">
                {codex.party?.length ? (
                  <section className="trail-seen-squad">
                    <h3>Your squad</h3>
                    <ul>
                      {codex.party.map((member) => {
                        const survived = result?.won && result.survivors?.includes(member.name);
                        const killerKnown = member.killerId && knowsId(member.killerId);
                        let fate = 'Alive';
                        if (!member.alive) {
                          if (member.cause === 'the Storm') fate = 'eliminated by the Storm';
                          else if (member.cause === 'a sniper') fate = 'eliminated by a sniper';
                          else if (member.cause === 'fall damage') fate = 'eliminated by fall damage';
                          else if (member.cause === 'a car explosion') {
                            fate = 'eliminated by a car explosion';
                          } else if (member.killerName || member.killerId) {
                            fate = `eliminated by ${killerKnown ? member.killerName : '???'}`;
                          } else if (member.cause) fate = `eliminated by ${member.cause}`;
                          else fate = 'eliminated';
                        } else if (survived) {
                          fate = 'Victory Royale';
                        }
                        return (
                          <li key={member.name} className={member.alive ? '' : 'is-dead'}>
                            <EventIconImg outfit={member.outfit} alt="" />
                            <span className="trail-seen-name">
                              {member.name}
                              {member.sidekick ? ' · sidekick' : ''}
                            </span>
                            {!member.alive && member.placement ? (
                              <span className="trail-seen-place">#{member.placement}</span>
                            ) : null}
                            {survived ? <span className="trail-seen-place">#1</span> : null}
                            <span className={`trail-seen-fate ${member.alive ? 'is-alive' : ''}`}>
                              {fate}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ) : null}
                {(() => {
                  const revealUnseen = screen === 'result';
                  const squads = (codex.squads || [])
                    .map((squad) => ({
                      ...squad,
                      members: squad.members.filter(
                        (member) => revealUnseen || member.seen || !member.alive,
                      ),
                    }))
                    .filter((squad) => squad.members.length);
                  if (!squads.length) {
                    return codex.party?.length ? null : (
                      <p className="hint">No living players spotted yet, and nobody else has been eliminated.</p>
                    );
                  }
                  return squads.map((squad) => {
                    const members = [...squad.members].sort((a, b) => Number(a.alive) - Number(b.alive));
                    const deadCount = members.filter((member) => !member.alive).length;
                    return (
                    <section key={squad.id} className="trail-seen-squad">
                      <h3>
                        {squad.theme || 'Squad'}
                        {deadCount ? ` · ${deadCount} dead` : ''}
                      </h3>
                      <ul>
                        {members.map((member) => {
                          const known = knowsId(member.id);
                          const killerKnown = member.death?.killerId && knowsId(member.death.killerId);
                          let fate = '';
                          if (!member.alive) {
                            if (member.death?.kind === 'fall') fate = 'died in the storm';
                            else if (member.death?.kind === 'killed') {
                              fate = `killed by ${killerKnown ? member.death.killerName : '???'}`;
                            } else fate = 'eliminated';
                          }
                          return (
                            <li key={member.id || member.name} className={member.alive ? '' : 'is-dead'}>
                              <EventIconImg outfit={member.outfit} alt="" />
                              <span className="trail-seen-name">{known ? member.name : '???'}</span>
                              {member.alive ? (
                                <span className="trail-seen-fate is-alive">Alive</span>
                              ) : (
                                <>
                                  {member.placement ? (
                                    <span className="trail-seen-place">#{member.placement}</span>
                                  ) : null}
                                  <span className="trail-seen-fate">{fate}</span>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </section>
                    );
                  });
                })()}
              </div>
            )}
          </div>
        ) : null}
        <div className="catalogue-scroll trail-log" tabIndex={0} aria-label="Trail log">
          {logLines.map((line, index) => (
            <p
              key={`${index}-${line.slice(0, 24)}`}
              className={`trail-log-line${String(line).startsWith('Override Activated') ? ' is-override' : ''}`}
            >
              {formatTrailLogLine(line, skinNamePattern)}
            </p>
          ))}
          <div ref={logEndRef} />
        </div>
        {screen === 'play' && choices ? (
          <div className="trail-choices">
            {choices.map((option) => (
              <button
                key={option}
                type="button"
                className="primary-button"
                onClick={() => pickChoice(option)}
              >
                {option}
              </button>
            ))}
          </div>
        ) : null}
        {screen === 'result' && result ? (
          <div className="trail-result">
            <h2>{result.won ? 'Victory Royale!' : `Placed #${result.placement}`}</h2>
            <div className="import-actions">
              <button type="button" className="primary-button" onClick={() => setFieldMenu('players')}>
                Results
              </button>
              <button type="button" className="primary-button" onClick={backToSelect}>
                Back to squad select
              </button>
              <button type="button" className="ghost-button" onClick={onBack}>
                Main Menu
              </button>
            </div>
          </div>
        ) : null}
        {screen === 'play' && !choices ? <p className="hint">Writing...</p> : null}
      </div>
    );
  }

  return (
    <div className="fort-sort fort-sort-screen trail-screen">
      <header className="catalogue-header trail-header">
        <h1 className={isForFunSelect ? 'is-for-fun' : undefined}>
          {isForFunSelect ? 'Battle Bus Trail · For Fun' : 'Battle Bus Trail'}
          {hardMode && hardModeUnlocked ? ' · Hard Mode' : ''}
        </h1>
        <SquadStatusBar members={headerMembers} />
      </header>

      <div className="trail-start-bar">
        {hardModeUnlocked ? (
          <button
            type="button"
            className={`trail-hard-button${hardMode ? ' is-on' : ''}`}
            aria-pressed={hardMode}
            onClick={() => setHardMode((current) => !current)}
          >
            {hardMode ? 'Hard Mode on' : 'Hard Mode'}
          </button>
        ) : null}
        <button
          type="button"
          className="betting-start"
          disabled={
            partyIds.length !== 4 ||
            busy ||
            (!isForFunSelect && (runsLeft <= 0 || partyHasLocked || sidekickIsLocked))
          }
          onClick={() => startRun({ forFun: isForFunSelect })}
        >
          {isForFunSelect
            ? `Drop in (${partyIds.length}/4 skins${sidekickId ? ' · sidekick' : ''})`
            : `Drop in (${partyIds.length}/4 skins${sidekickId ? ' · sidekick' : ''} · ${runsLeft} run${
                runsLeft === 1 ? '' : 's'
              } left)`}
        </button>
      </div>

      <div
        className="catalogue-scroll"
        tabIndex={0}
        aria-label={isForFunSelect ? 'For Fun squad select' : 'Trail squad select'}
      >
        <h2 className="shop-section-title">Sidekick (optional)</h2>
        {ownedSidekicks.length === 0 ? (
          <p className="hint">Optional — buy sidekick rolls in the Shop if you want one.</p>
        ) : (
          <div className="catalogue-grid fort-sort-select-grid">
            {ownedSidekicks.map((sidekick) => {
              const resting = !isForFunSelect && lockedSidekickIds.has(sidekick.id);
              return (
                <button
                  key={sidekick.id}
                  type="button"
                  className={`catalogue-card fort-sort-pick revealed ${
                    sidekickId === sidekick.id ? 'is-selected' : ''
                  } ${resting ? 'is-locked' : ''}`}
                  title={
                    resting
                      ? 'Resting until 6:00 AM Central (same reset as hangman attempts)'
                      : sidekick.name
                  }
                  onClick={() => {
                    if (resting) return;
                    setSidekickId((current) => (current === sidekick.id ? null : sidekick.id));
                  }}
                >
                  <p className="catalogue-name">{sidekick.name}</p>
                  {resting ? <p className="catalogue-meta">Resting</p> : null}
                  <span className="fort-sort-check" aria-hidden="true">
                    {sidekickId === sidekick.id ? '✓' : ''}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <h2 className="shop-section-title">Squad skins</h2>
        <div className="betting-search-row" style={{ marginBottom: 12 }}>
          <input
            type="search"
            className="betting-skin-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search skins"
            aria-label="Search skins"
          />
          <button
            type="button"
            className="ghost-button"
            onClick={() => setPartyIds([])}
            disabled={!partyIds.length}
          >
            Clear squad
          </button>
        </div>
        <div className="fort-sort-sort-row fort-sort-sort-row--solo">
          <select
            className="fort-sort-sort-select"
            value={selectSort}
            onChange={(event) => setSelectSort(event.target.value)}
            aria-label="Sort skins"
          >
            <option value={SELECT_SORT.NUMBER}>Sort by Number</option>
            <option value={SELECT_SORT.SEASON}>Sort by Season</option>
            <option value={SELECT_SORT.SERIES}>Sort by Series</option>
            <option value={SELECT_SORT.LEVEL}>Sort by Level</option>
          </select>
        </div>
        {visibleSkins.length === 0 ? (
          <p className="hint">No skins to show.</p>
        ) : selectSort === SELECT_SORT.SEASON ? (
          renderSections(seasonSections)
        ) : selectSort === SELECT_SORT.SERIES ? (
          renderSections(seriesSections)
        ) : selectSort === SELECT_SORT.LEVEL ? (
          renderPickGrid(levelSorted)
        ) : (
          renderPickGrid(visibleSkins)
        )}
      </div>

      <nav
        className={`catalogue-sort-bar ${
          forFunUnlocked || isForFunSelect ? 'catalogue-sort-bar--two' : 'catalogue-sort-bar--single'
        }`}
        aria-label="Trail"
      >
        <button type="button" className="catalogue-sort-button" onClick={onBack}>
          Main Menu
        </button>
        {isForFunSelect ? (
          <button type="button" className="catalogue-sort-button" onClick={openRankedSelect}>
            Ranked
          </button>
        ) : forFunUnlocked ? (
          <button type="button" className="catalogue-sort-button" onClick={openForFunSelect}>
            For Fun
          </button>
        ) : null}
      </nav>
    </div>
  );
}
