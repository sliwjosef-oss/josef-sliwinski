import { getCatalogueSeriesKey } from '../utils/seriesSort';

/** Squad flavor pools shown in encounter text + event images. */
export const SQUAD_VISUAL_POOLS = [
  {
    key: 'anime-legends',
    groupLabel: 'Anime Legends skins',
    soloLabel: 'Anime Legends skin',
    series: ['anime-legends'],
    odds: [-15, 0, 20],
  },
  {
    key: 'anime-originals',
    groupLabel: 'Anime Originals skins',
    soloLabel: 'Anime Originals skin',
    series: ['anime-originals'],
    odds: [-15, 0, 20],
  },
  {
    key: 'cartoon',
    groupLabel: 'Cartoon Legends skins',
    soloLabel: 'Cartoon Legends skin',
    series: ['cartoon'],
    odds: [-10, 5, 10],
  },
  {
    key: 'star-wars',
    groupLabel: 'Star Wars skins',
    soloLabel: 'Star Wars skin',
    series: ['star-wars'],
    odds: [-5, 5, 10],
  },
  {
    key: 'marvel',
    groupLabel: 'Marvel skins',
    soloLabel: 'Marvel skin',
    series: ['marvel'],
    odds: [-5, 10, 5],
  },
  {
    key: 'icon',
    groupLabel: 'Icon skins',
    soloLabel: 'Icon skin',
    series: ['icon'],
    odds: [0, 10, 0],
  },
  {
    key: 'gaming-legends',
    groupLabel: 'Gaming Legends skins',
    soloLabel: 'Gaming Legends skin',
    series: ['gaming-legends'],
    odds: [-10, 0, 15],
  },
  {
    key: 'sports',
    groupLabel: 'sports skins',
    soloLabel: 'sports skin',
    series: ['sports', 'nfl'],
    odds: [-47, -32, 80],
  },
  {
    key: 'space',
    groupLabel: 'Space Explorer skins',
    soloLabel: 'Space Explorer skin',
    series: ['space-voyagers'],
    odds: [5, 5, -5],
  },
  {
    key: 'tv-legends',
    groupLabel: 'TV Legends skins',
    soloLabel: 'TV Legends skin',
    series: ['tv-legends'],
    odds: [-10, 5, 10],
  },
  {
    key: 'peely',
    groupLabel: 'Peely skins',
    soloLabel: 'Peely skin',
    series: ['nanners'],
    odds: [15, 5, -15],
  },
  {
    key: 'dc',
    groupLabel: 'DC skins',
    soloLabel: 'DC skin',
    series: ['dc'],
    odds: [-5, 10, 5],
  },
  {
    key: 'aliens',
    groupLabel: 'Alien skins',
    soloLabel: 'Alien skin',
    series: ['aliens'],
    odds: [0, 5, 5],
  },
  {
    key: 'midas-family',
    groupLabel: 'Midas Family skins',
    soloLabel: 'Midas Family skin',
    series: ['midas-family'],
    odds: [-10, 0, 15],
  },
  {
    key: 'winterfest',
    groupLabel: 'Winterfest skins',
    soloLabel: 'Winterfest skin',
    series: ['winterfest'],
    odds: [10, 5, -10],
  },
  {
    key: 'fortnightmares',
    groupLabel: 'Fortnightmares skins',
    soloLabel: 'Fortnightmares skin',
    series: ['fortnightmares'],
    odds: [-5, 0, 10],
  },
  {
    key: 'wwe-legends',
    groupLabel: 'WWE Legends skins',
    soloLabel: 'WWE Legends skin',
    series: ['wwe-legends'],
    odds: [-15, 0, 20],
  },
  {
    key: 'food',
    groupLabel: 'Food skins',
    soloLabel: 'Food skin',
    series: ['food'],
    odds: [15, 5, -15],
  },
  {
    key: 'toys',
    groupLabel: 'Toy skins',
    soloLabel: 'Toy skin',
    series: ['toys'],
    odds: [10, 5, -10],
  },
  {
    key: 'robots',
    groupLabel: 'Robot skins',
    soloLabel: 'Robot skin',
    series: ['robots'],
    odds: [-5, 5, 5],
  },
  {
    key: 'animals',
    groupLabel: 'Animal skins',
    soloLabel: 'Animal skin',
    series: ['animals'],
    odds: [5, 10, -5],
  },
  {
    key: 'fishies',
    groupLabel: 'Fishies skins',
    soloLabel: 'Fishies skin',
    series: ['fishies'],
    odds: [10, 5, -10],
  },
  {
    key: 'joneseys',
    groupLabel: 'Joneseys skins',
    soloLabel: 'Joneseys skin',
    series: ['joneseys'],
    odds: [0, 5, 5],
  },
  {
    key: 'ravens',
    groupLabel: 'Ravens skins',
    soloLabel: 'Ravens skin',
    series: ['ravens'],
    odds: [-10, 0, 15],
  },
  {
    key: 'kitties',
    groupLabel: 'Kitties skins',
    soloLabel: 'Kitties skin',
    series: ['kitties'],
    odds: [10, 5, -10],
  },
  {
    key: 'team-leaders',
    groupLabel: 'Team Leaders skins',
    soloLabel: 'Team Leaders skin',
    series: ['team-leaders'],
    odds: [0, 5, 5],
  },
  {
    key: 'knights',
    groupLabel: 'Knights skins',
    soloLabel: 'Knights skin',
    series: ['knights'],
    odds: [-5, 5, 10],
  },
  {
    key: 'billiard-warriors',
    groupLabel: 'Billiard Warriors skins',
    soloLabel: 'Billiard Warriors skin',
    series: ['billiard-warriors'],
    odds: [0, 10, 0],
  },
  {
    key: 'forestry',
    groupLabel: 'Forestry skins',
    soloLabel: 'Forestry skin',
    series: ['forestry'],
    odds: [10, 5, -5],
  },
];

/** Boss portrait pools — collabs only, never general collaborations. */
export const BOSS_SERIES_KEYS = [
  'icon',
  'marvel',
  'star-wars',
  'gaming-legends',
  'other-collab-skins',
  'anime-legends',
  'anime-originals',
  'cartoon',
  'tv-legends',
  'wwe-legends',
  'dc',
];

/**
 * Item art. A filename is served from https://fortnite.gg/img/weapons/{file}
 * and comes from that weapon page's hero image. A full URL is a Fortnite Wiki
 * item icon, used when Fortnite.gg has no weapon page.
 * Buggy Bomb uses the Special Buggy Ball icon. That is Buggy's explosive on Fortnite.gg.
 */
export const FORTNITE_GG_ITEM_ICONS = {
  Medkit: 't-icon-medkit-l.2x.webp',
  'Shield Potion': 't-icon-br-shieldpotionmk2-l.2x.webp',
  Bandage: 't-icon-br-bandagesmk2-l.2x.webp',
  'Chug Jug': 't-icon-br-sm-athena-chugjug-l.2x.webp',
  'Slurp Juice': 't-icon-items-purplestuff-01-l.2x.webp',
  Grenade: 'tticonbrgrenadel.2x.webp',
  Clinger: 't-t-icon-br-sm-sticky-grenade-l.2x.webp',
  'Chug Splash': 't-t-icon-br-brchugbomb-l.2x.webp',
  'Boogie Bomb': 't-t-icon-br-sm-athena-dancegrenade-l.2x.webp',
  'Rocket Launcher': 't-icon-weapons-rocketlaunchermark2base-l.2x.webp',
  'Launch Pad': 't-icon_trap_athena_launchpad-l.2x.webp',
  'Rift-To-Go': 't-icon-br-rift-globe-l.2x.webp',
  Bush: 't-t-icon-br-sm-athena-bush-01-l.2x.webp',
  'Port-a-Bunker': 't-t-icon-br-portashack-l.2x.webp',
  'Port-a-Fort': 't-icon-br-sm-tower-grenade-l.2x.webp',
  'Port-a-Fortress': 't-icon-br-sk-legendary-tower-grenade-l.2x.webp',
  'Shield Keg': 't-t-icon-br-shieldsprinkleritem-l.2x.webp',
  'Buggy Bomb': 't_icon_br_explosive_cannonball_purpledrool_l.2x.webp',
  "Kenny's Respawn Token":
    "https://fortnite.weirdgloop.org/images/Kenny%27s_Respawn_Token_-_Item_-_Fortnite.png?4fc89",
  "Human Bill's Arc-Lightning Gun":
    'https://fortnite.weirdgloop.org/images/Arc-Lightning_Gun_-_Weapon_-_Fortnite.png?54df7',
  'Stick of Truth':
    'https://static.wikia.nocookie.net/fortnite/images/d/d0/Stick_of_Truth_-_Item_-_Fortnite.png/revision/latest?cb=20260109182600',
  Firebending:
    'https://static.wikia.nocookie.net/fortnite/images/7/70/Firebending_-_Item_-_Fortnite.png/revision/latest?cb=20240410172633',
  Waterbending:
    'https://static.wikia.nocookie.net/fortnite/images/8/82/Waterbending_-_Item_-_Fortnite.png/revision/latest?cb=20240326112051',
  Earthbending:
    'https://static.wikia.nocookie.net/fortnite/images/a/aa/Earthbending_-_Item_-_Fortnite.png/revision/latest?cb=20240410172654',
  Airbending:
    'https://static.wikia.nocookie.net/fortnite/images/7/7b/Airbending_-_Item_-_Fortnite.png/revision/latest?cb=20240410172614',
  Kamehameha:
    'https://static.wikia.nocookie.net/fortnite/images/2/23/Kamehameha_-_Item_-_Fortnite.png/revision/latest?cb=20220816104122',
  'Infinity Blade': 't-icon-weapons-blade-athena-l.2x.webp',
  'Mythic Goldfish': 't-t-icon-br-bucketnicegadget-l.2x.webp',
  'Sith Apprentice Lightsaber': 't-t-icon-br-sharp-plottwist-red-l.2x.webp',
  'Jedi Apprentice Lightsaber': 't-t-icon-br-sharp-plottwist-blue-l.webp',
  "Midas' Drum Gun": 't-icon-weapons-midasdrumgun-l.webp',
  "TNTina's Boom Bow": 't-icon-weapons-tntinabow-l.webp',
  'Kinetic Blade': 't_icon_weapons_limehandachi_l.2x.webp',
  'Typhoon Blade': 't_icon_br_typhoonblade_l.2x.webp',
  'Nitro Fists': 't-icon-br-gauntlet-nitro-l.2x.webp',
  'Shockwave Hammer': 't-icon-weapons-shockwavemacemeleeweapon-l.2x.webp',
  Kneecapper: 't_icon_br_electrobat_l.webp',
  Leekcapper: 't_icon_br_electrobat_l.webp',
  'Business Turret': 't-t-icon-br-gadget-deployableturret-briefcase-l.2x.webp',
  Jetpack: 't-t-icon-br-sk-jetpack-junkpak-l.2x.webp',
  AR: 't-icon-weapons-assaultriflemark2base-l.2x.webp',
  SMG: 't-icon-weapons-submachinegunmark2base-l.webp',
  Shotgun: 't-icon-weapons-pumpshotgunmark2base-l.webp',
};

/** Slug used on https://fortnite.gg/weapons/weapon/{slug} */
export const FORTNITE_GG_WEAPON_SLUGS = {
  Medkit: 'med-kit',
  'Med Kit': 'med-kit',
  'Shield Potion': 'shield-potion',
  Bandage: 'bandage',
  'Chug Jug': 'chug-jug',
  'Slurp Juice': 'slurp-juice',
  Grenade: 'grenade',
  Clinger: 'clinger',
  'Chug Splash': 'chug-splash',
  'Boogie Bomb': 'boogie-bomb',
  'Rocket Launcher': 'rocket-launcher',
  'Launch Pad': 'launch-pad',
  'Rift-To-Go': 'rift-to-go',
  Bush: 'bush',
  'Port-a-Bunker': 'port-a-bunker',
  'Port-a-Fort': 'port-a-fort',
  'Infinity Blade': 'infinity-blade',
  AR: 'assault-rifle',
  SMG: 'tactical-submachine-gun',
  Shotgun: 'pump-shotgun',
};

/** Prefer the 2x art, then the 1x file if the first fails. */
export function getFortniteGgIconUrls(itemName) {
  const file = FORTNITE_GG_ITEM_ICONS[itemName];
  if (!file) return [];
  if (/^https?:\/\//i.test(file)) return [file];
  const full = `https://fortnite.gg/img/weapons/${file}`;
  const smaller = full.replace('.2x.webp', '.webp');
  return full === smaller ? [full] : [full, smaller];
}

export function getFortniteGgWeaponPage(itemName) {
  const slug = FORTNITE_GG_WEAPON_SLUGS[itemName];
  if (!slug) return null;
  return `https://fortnite.gg/weapons/weapon/${slug}`;
}
export function groupOutfitsBySeriesKey(outfits = []) {
  const map = new Map();
  for (const outfit of outfits) {
    const key = getCatalogueSeriesKey(outfit);
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(outfit);
  }
  return map;
}

function shuffle(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickOutfitsFromSeries(bySeries, seriesKeys, count) {
  const pool = [];
  for (const key of seriesKeys) {
    const list = bySeries.get(key);
    if (list?.length) pool.push(...list);
  }
  // Ownership never gates encounters — fall back to the full catalogue if needed.
  if (!pool.length) {
    for (const list of bySeries.values()) {
      if (list?.length) pool.push(...list);
    }
  }
  if (!pool.length) return [];
  return shuffle(pool).slice(0, Math.max(1, count));
}

export function pickRandomPool(pools = SQUAD_VISUAL_POOLS) {
  return pools[Math.floor(Math.random() * pools.length)];
}

export function squadCountFromGroupWord(word = '') {
  if (word.includes('duo')) return 2;
  if (word.includes('trio')) return 3;
  return 4;
}
