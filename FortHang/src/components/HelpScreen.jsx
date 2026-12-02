import { useState } from 'react';
import {
  BASE_BOOST_BETS,
  BASE_DAILY_BET_RUNS,
  BASE_DAILY_TRAIL_RUNS,
  BASE_STAR_BETS,
  BOOST_BETS_TIER1,
  BOOST_BETS_TIER2,
  BET_WIN_POINTS,
  BOOST_BET_BONUS_DICE,
  DAILY_GUESS_BASE,
  DAILY_LOGIN_BONUS,
  DAILY_RUN_STEPS,
  HARD_FIELD_BONUS_DICE,
  HARD_MODE_PAYOUT_MULT,
  HARD_RIVAL_BONUS_DICE,
  HARD_RIVAL_MIN_ROLL,
  HARD_RIVAL_PAYOUT_MULT,
  STAR_BET_BONUS_DICE,
  STAR_BETS_TIER1,
  STAR_BETS_TIER2,
  SUPER_BET_ROUND_BONUS,
  TOURNAMENT_WIN_POINTS,
  TRAIL_FALLEN_PAYOUT,
  TRAIL_FALLEN_PAYOUT_TIER1,
  TRAIL_FALLEN_PAYOUT_TIER2,
  TRAIL_FALLEN_PAYOUT_TIER3,
  TRAIL_FALLEN_XP,
  TRAIL_SURVIVOR_PAYOUT,
  TRAIL_SURVIVOR_PAYOUT_TIER1,
  TRAIL_SURVIVOR_PAYOUT_TIER2,
  TRAIL_SURVIVOR_PAYOUT_TIER3,
  TRAIL_SURVIVOR_XP,
} from '../utils/economy';
import { FIVE_STAR_NAMES, THREE_STAR_NAMES } from '../fortSort/simulate';
import { hasAchievement } from '../utils/achievementStore';
import { LEVEL_XP_THRESHOLDS, MAX_SKIN_LEVEL } from '../utils/skinLevels';

const DAILY_RUN_LADDER = DAILY_RUN_STEPS.map((step, index) => {
  const piece = `${step.runs} (${step.cost})`;
  return index === DAILY_RUN_STEPS.length - 1 ? `then ${piece}` : piece;
}).join(', ');

const SECTIONS = [
  { id: 'skins', title: 'Collecting skins' },
  { id: 'sidekicks', title: 'Collecting sidekicks' },
  { id: 'loading', title: 'Loading screens' },
  { id: 'weebucks', title: 'Weebucks' },
  { id: 'shop', title: 'Shop' },
  { id: 'betting', title: 'Betting' },
  { id: 'trail', title: 'Battle Bus Trail' },
  { id: 'levels', title: 'Skin levels' },
];

export default function HelpScreen({ onBack, onDeleteAllData }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  return (
    <div className="help-screen">
      <header className="catalogue-header">
        <h1>Help</h1>
        <p className="subtitle">How FortHang, the Shop, and Betting fit together.</p>
        <div className="header-actions">
          <button type="button" className="secondary-button" onClick={onBack}>
            Back to Hangman
          </button>
        </div>
      </header>

      <nav className="help-toc" aria-label="Help topics">
        {SECTIONS.map((section) => (
          <a key={section.id} className="help-toc-link" href={`#help-${section.id}`}>
            {section.title}
          </a>
        ))}
      </nav>

      <section id="help-skins" className="help-section">
        <h2>Collecting skins</h2>
        <p>
          FortHang is hangman with Fortnite outfit names. Each round spends one skin attempt. You gain
          1 attempt every 30 minutes, and unused attempts bank up to {DAILY_GUESS_BASE}. FortHang shop
          upgrades can lower that timer by 1 minute at a time, down to 10 minutes. Achievements
          can raise that cap to 60, 70, or 80. Shop packs add attempts immediately, even past the cap.
          Wins and losses both use an attempt.
        </p>
        <p>
          Guess letters before Peely is fully bananated. Season and flavor hints appear while you play.
          A correct name adds that outfit to your Skin Catalogue. Only undiscovered skins are offered
          for hangman rounds. Battle Bus Trail unlocks at 4 discovered skins, Betting at 16, the
          Shop at 32, and Music at 64.
        </p>
        <p>
          Discovering every skin unlocks an achievement that awards 30,000 weebucks.
        </p>
      </section>

      <section id="help-sidekicks" className="help-section">
        <h2>Collecting sidekicks</h2>
        <p>
          Unlock sidekicks in the Shop. Rolls can duplicate. Rare collabs are 10%; SpongeBob, Spyro,
          and Krypto are 1% ultra rare. On Battle Bus Trail, a rare sidekick starts the match with a
          random Epic item, and an ultra rare sidekick starts with a random Legendary item. Unowned
          sidekicks show as silhouettes. Rolls come in packs of 1, 3, or 5, and the Sidekick
          Catalogue tracks unique kinds and total copies.
        </p>
      </section>

      <section id="help-loading" className="help-section">
        <h2>Loading screens</h2>
        <p>
          Winning a Betting tournament with one of your bets, or earning a Victory Royale on a ranked
          Battle Bus Trail run, unlocks one loading screen you do not already own. For Fun runs,
          Simulate, and a tournament your bets do not win award none. Unowned screens show as
          silhouettes. Tap an owned screen to see the full picture. Open the list from Other Catalogues.
        </p>
      </section>

      <section id="help-weebucks" className="help-section">
        <h2>Weebucks</h2>
        <p>
          Weebucks are the FortHang currency. Earn them mainly in Betting when your bet skins win
          matches. Extra sources include tournament-win bonuses and the catalogue-complete reward.
          Opening the game also grants a daily login bonus of {DAILY_LOGIN_BONUS} weebucks once per
          day (resets at 6:00 AM Central Time).
        </p>
        <p>
          <strong>Battle Bus Trail</strong> also pays weebucks at the end of a ranked run:{' '}
          {TRAIL_SURVIVOR_PAYOUT} per surviving squad member and {TRAIL_FALLEN_PAYOUT} per fallen
          member (sidekick counts). Shop upgrades raise survivor payout to {TRAIL_SURVIVOR_PAYOUT_TIER1},
          then {TRAIL_SURVIVOR_PAYOUT_TIER2}, then {TRAIL_SURVIVOR_PAYOUT_TIER3}, and fallen payout to{' '}
          {TRAIL_FALLEN_PAYOUT_TIER1}, then {TRAIL_FALLEN_PAYOUT_TIER2}, then {TRAIL_FALLEN_PAYOUT_TIER3}.
          Hard Mode doubles that payout. For Fun runs award no weebucks.
        </p>
        <p>
          Spend weebucks in the Shop on more hangman attempts, sidekick rolls, betting upgrades,
          Battle Bus Trail unlocks, and lobby songs.
        </p>
      </section>

      <section id="help-shop" className="help-section">
        <h2>Shop</h2>
        <p>The Shop has five kinds of purchases:</p>
        <ul>
          <li>
            <strong>FortHang</strong> — skin attempt packs add hangman attempts immediately, even past
            the refill cap. Below those, the attempt timer starts at 30 minutes. Buy the reductions in
            order, from 29 minutes (500 weebucks) down to 10 minutes (10000 weebucks). Each one cuts
            the timer by 1 minute. Free attempts still refill by 1 up to your cap.
          </li>
          <li>
            <strong>Sidekick rolls</strong> — random sidekick pulls, including rares and ultra-rares.
          </li>
          <li>
            <strong>Betting upgrades</strong> — permanently unlock better Betting tools and
            payouts (stronger dice, a faster dice roller, match rerolls, higher Top 8 / Top 64 / tournament
            rewards, Select random, seeding, extra lives, and more Betting runs). Simulate all appears
            after every other betting upgrade is owned.
          </li>
          <li>
            <strong>Battle Bus Trail upgrades</strong> — daily runs, payouts, damage resists, For Fun
            mode, boss loot, and Trail events. Each item shows its own price.
          </li>
          <li>
            <strong>Music</strong> — the tab appears once Music is unlocked on the main menu. Season
            Ends Tonight, Under Broken Skin, Heartbeat in the Arcade, Crates and the Stoop, One More
            Drop, Fists Clenched High, Gilded Iron Hymn, Thunder on the High Plateau, Before The
            Map Gets Old, Too Free To Belong, When the Sky Cracks, Flat Tires and Final Circles,
            Welcome Home Flakey, Where the Seven Fell, Order Control Discipline, and Where Sovereign
            Skies Collide each cost 500 weebucks. Preview starts 20 seconds into the song, fades in,
            and plays for 30 seconds. Concrete Pressure and
            Break the Perimeter are already in the lobby list. Other songs are unlocked through
            Achievements. Owning 20 tracks unlocks Panic on the Dance Floor. Playlist sits at the
            top of the Music page. Turn it on, then mark which unlocked songs can play. Those songs
            shuffle, and the next one starts when a song finishes. Opening the app starts a new
            setlist. Playlist playback keeps going with the phone screen off.
          </li>
        </ul>
        <p>Many upgrades unlock in tiers — buy the earlier one before the next appears as Available.</p>
      </section>

      <section id="help-betting" className="help-section">
        <h2>Betting</h2>
        <p>
          Betting is a ranking and tournament playground. Only skins you have discovered in FortHang can
          enter. The main mode is Betting. Ranking, Bracket, and Simulate are side modes, opened from
          Modes.
        </p>
        <ul>
          <li>
            <strong>Ranking</strong> — pick skins and sort them favorite to least favorite.
          </li>
          <li>
            <strong>Bracket</strong> — pick skins and manually choose winners in a double-elimination
            bracket.
          </li>
          <li>
            <strong>Simulate</strong> — dice decide each matchup. Each side rolls Nd100 and keeps the
            highest.
          </li>
          <li>
            <strong>Betting</strong> — every discovered skin enters a simulated double-elim. You pick
            which skins to bet on.
          </li>
          {hasAchievement('bet-plays-100') ? (
            <li>
              <strong>Hard Mode</strong> — a betting run where the rest of the field rolls{' '}
              {HARD_FIELD_BONUS_DICE} extra dice. One rival bet is chosen per super bet. Rivals roll{' '}
              {HARD_RIVAL_BONUS_DICE} extra dice instead, and reroll anything under {HARD_RIVAL_MIN_ROLL}.
              Round payouts are ×{HARD_MODE_PAYOUT_MULT}, or ×{HARD_RIVAL_PAYOUT_MULT} when your bet or
              super bet beats a rival. The tournament-win bonus and skin XP are also ×
              {HARD_MODE_PAYOUT_MULT}. A super bet still doubles XP on top of that.
            </li>
          ) : null}
        </ul>
        <p>Dice counts, before any bet bonus:</p>
        <ul>
          <li>
            <strong>1</strong> — Other, General Collaborations, Sports, and OG Soldiers
          </li>
          <li>
            <strong>2</strong> — Golden Series, and the default for the other catalogue groups
          </li>
          <li>
            <strong>3</strong> — DC, Icon, Other Collab Skins, Marvel, and Star Wars; also{' '}
            {[...THREE_STAR_NAMES].join(', ')}
          </li>
          <li>
            <strong>4</strong> — TV Legends, WWE Legends, Anime Legends, Cartoon Legends, and Gaming
            Legends (4 is the minimum for a Gaming Legends skin)
          </li>
          <li>
            <strong>5</strong> — star skins: {[...FIVE_STAR_NAMES].join(', ')}
          </li>
          {hasAchievement('sidekicks-50') ? (
            <li>
              <strong>Sidekicks</strong> — owned sidekicks enter Betting with discovered skins. Common
              sidekicks roll 2 dice, rare ones roll 4, and ultra rare ones roll 5. Rare and ultra rare
              sidekicks also appear as Sidekick squads in Battle Bus Trail. Icons show either way, and
              an unowned sidekick is labeled ???.
            </li>
          ) : null}
        </ul>
        <p>Finished tournaments can be saved and reopened from the Saved list.</p>
        <p>
          All discovered skins enter. Pick up to {BASE_STAR_BETS} super bet{' '}
          {BASE_STAR_BETS === 1 ? 'skin' : 'skins'} (+{STAR_BET_BONUS_DICE} dice, +{SUPER_BET_ROUND_BONUS}{' '}
          weebucks on every round payout, 2× XP) and up to {BASE_BOOST_BETS} bet{' '}
          {BASE_BOOST_BETS === 1 ? 'skin' : 'skins'} (+{BOOST_BET_BONUS_DICE} dice). Achievements raise
          super bets to {STAR_BETS_TIER1}, then {STAR_BETS_TIER2}, and bets to {BOOST_BETS_TIER1}, then{' '}
          {BOOST_BETS_TIER2}. Shop upgrades raise the dice bonuses. Placement XP is 1st 200, 2nd–4th 100, 5th–7th 50, and 25
          otherwise. Levels permanently add dice (level 2: +1, level 4: +2, level 5+: +3, level 10: +4) and reroll
          anything under the floor (levels 1–4: reroll 1–5, levels 5–9: reroll 1–10, level 10: reroll 1–20),
          even for non-bets.
          Base payout is {BET_WIN_POINTS} weebucks per bet win. Winning the tournament pays{' '}
          {TOURNAMENT_WIN_POINTS} weebucks. Bets lock until 6:00 AM Central Time. Betting
          runs start at {BASE_DAILY_BET_RUNS}. The Shop raises them one step at a time: {DAILY_RUN_LADDER}.
        </p>
        <ul>
          <li>
            <strong>Super bets</strong> — +{STAR_BET_BONUS_DICE} dice by default. The Shop adds 1 die
            for 1000 weebucks, then 1 more for 2000. Also +{SUPER_BET_ROUND_BONUS} weebucks on every
            round payout, and 2× placement XP. Optional shop unlock: one extra life per super bet per
            run (first loss flips to a win).
          </li>
          <li>
            <strong>Bets</strong> — +{BOOST_BET_BONUS_DICE} die by default. The Shop adds 1 die for 500
            weebucks, then 1 more for 1500.
          </li>
          <li>
            <strong>Base payout</strong> — {BET_WIN_POINTS} weebucks per bet-skin win. Shop upgrades
            raise Top 8 and Top 64 wins, and the tournament-win bonus (starts at{' '}
            {TOURNAMENT_WIN_POINTS}).
          </li>
          <li>
            <strong>Reroll match</strong> — shop unlock adds a button next to Finish, and it stays
            next to Next match. The first tier is 1 reroll per tournament (500), then 3 (1000), then 5
            (2000).
          </li>
          <li>
            <strong>Locks</strong> — skins you bet stay locked until 6:00 AM Central Time.
          </li>
          <li>
            <strong>Seeding</strong> — with the shop unlock, super bets take the top seeds, then bet
            skins, then everyone else.
          </li>
        </ul>
        <p>
          The betting status panel tracks your picks, eliminations, places, rolls, and any extra-life
          💖 flips.
        </p>
      </section>

      <section id="help-trail" className="help-section">
        <h2>Battle Bus Trail</h2>
        <p>
          An Oregon Trail–style Battle Royale run. Fight, Loot, Rest, or Rotate each turn while the
          Storm closes and enemies show up.
        </p>
        <ul>
          <li>
            <strong>Squad</strong> — pick 4 discovered skins before you drop in. An owned sidekick
            is optional. A rare sidekick packs a random Epic item, and an ultra rare sidekick packs
            a random Legendary item. After a ranked run, that sidekick rests until the next 6:00 AM Central
            reset, the same day boundary as hangman attempts. Squad skins lock until that same
            6:00 AM Central Time reset. The top row shows health (♥) and shield (🛡). The shield bar
            hides at 0. Fallen members are crossed out. The first skin you pick wears the crown
            and uses the squad's items. If they fall, the crown passes to someone else at random,
            sidekick included. A hit has a 1% chance to make that player lag: they deal half damage
            until they go 3 rounds without taking damage. Another hit while lagging has a 30% chance
            to crash their game. Dancing 💃, AFK 💤, and lag 📶 show on the squad icons. Between turns,
            a squad member can go AFK or take fall damage. A hard fall can eliminate them.
          </li>
          <li>
            <strong>Enemy type</strong> — you can see who showed up, but not whether they are bots,
            players, or sweats. Every lobby has at least one sweat squad. The fight panel says
            Type: ???. A Read is only a guess and can be wrong.
          </li>
          <li>
            <strong>Trail runs</strong> — {BASE_DAILY_TRAIL_RUNS} per day by default. The Shop raises
            them one step at a time: {DAILY_RUN_LADDER}. These are separate from
            Betting runs. Ranked Drop in locks those skins until 6:00 AM Central Time.{" "}
            <strong>For Fun</strong> is locked until you buy it in the Shop (5000 weebucks). It
            opens a separate squad select with no locks or Trail-run limit, and awards no weebucks
            or skin XP. Play 100 games of Battle Bus Trail to unlock Hard Mode. It is the same run,
            except one squad becomes turbo sweats: 1.5× health, 1.5× damage, and only your squad
            can eliminate them. Cars, other squads, and the Storm do not hurt them. They still fall
            one player at a time. Hard Mode also has 3 to 5 other sweat squads besides that turbo squad.
            Hard Mode pays double weebucks and double skin XP.
          </li>
          <li>
            <strong>Event images</strong> — encounters show skin icons from Anime Legends, Anime
            Originals, Cartoon Legends, TV Legends, WWE Legends, Star Wars, Marvel, DC, Icon, Gaming
            Legends, Sports, Space Explorers, Peely, Food, Toys, Robots, Animals, Aliens, Midas
            Family, Winterfest, Fortnightmares, Fishies, Joneseys, Ravens, Kitties, Team Leaders,
            Knights, Billiard Warriors, and Forestry pools.
            {hasAchievement('sidekicks-50')
              ? ' Rare and ultra rare sidekicks can also appear together as Sidekick squads.'
              : ''}{' '}
            Those picks use the full catalogue —
            icons always show, but undiscovered skins are labeled ???. Solos show 1 skin, squads show
            up to 4. Bosses use a random collab skin. Loot drops show an item card (icons from
            fortnite.gg when available).
          </li>
          <li>
            <strong>Payout</strong> — {TRAIL_SURVIVOR_PAYOUT} weebucks per surviving squad member,{' '}
            {TRAIL_FALLEN_PAYOUT} per fallen member (sidekick counts). Shop upgrades raise survivor
            payout to {TRAIL_SURVIVOR_PAYOUT_TIER1}, then {TRAIL_SURVIVOR_PAYOUT_TIER2}, then{' '}
            {TRAIL_SURVIVOR_PAYOUT_TIER3}, and fallen payout to {TRAIL_FALLEN_PAYOUT_TIER1}, then{' '}
            {TRAIL_FALLEN_PAYOUT_TIER2}, then {TRAIL_FALLEN_PAYOUT_TIER3}.
          </li>
          <li>
            <strong>XP</strong> — skins earn {TRAIL_SURVIVOR_XP} XP if they survive, {TRAIL_FALLEN_XP}{' '}
            XP if they fall. Level 1+ skins take 5% less Storm damage. Fight damage gains 0.1× per
            level, from 1.1× at level 1 to 2× at level 10. Level 4+ skins take 5% less fight damage.
          </li>
          <li>
            <strong>Shop</strong> — Trail upgrades cover storm and fight resist, daily runs, payouts,
            For Fun mode, boss loot packs (Bending, Lightsabers, Infinity Blade, Kamehameha, Mythic
            Goldfish), and events (Legendary Supply Drop, Vending Machine, Floating
            Island, Fishing Spot, and Slurp Barrel). Kill 100 sweats to unlock the Pirate Shop
            Access Token. It is ranked only: a rare chest find that adds 500 weebucks to that run's
            payout.
            Each item shows its own price.
          </li>
          <li>
            <strong>Rest</strong> — use a healing item, or search for heals. Both can still draw the
            Storm. Medkits add +100 HP to one squad member you pick, and they do not add shield. Shield Potions
            add +50 shield to one member. A Shield Keg is Epic. It takes 2 turns to pour +100 shield
            for everyone. The Storm hits on those 2 turns, not the turn you tap it. It can still catch
            up while you wait, and an ambush halfway through cuts it to +50 shield.
            Slurp Juice, found in chests (about 4%), fills one member's health and shield. Chug
            Splash heals every living squad member, sidekick included, for +20 total — HP first,
            then any leftover fills shield (for example 94 HP gets +6 HP and +14 shield). Chug
            Jugs restore the whole squad and only drop after you unlock them (about 1% per chest). With Vending Machine
            unlocked, Rest can offer a one-item trade for Epic, Legendary, or Mythic loot. Slurp
            Barrel (shop unlock) can rarely appear when searching for heals and restores the whole
            squad to full HP.
          </li>
          <li>
            <strong>Rotate</strong> — Book it covers more ground but has a high chance of an
            open-field ambush, and in the final 10 that ambush always happens. Safer route moves
            slower, never gets ambushed, and takes one tick of Storm damage.
          </li>
          <li>
            <strong>Inventory</strong> — up to 10 item slots (stacks of the same item each use a
            slot). Grenades deal 30–45. Clingers deal 40–55. The Buggy Bomb stays out of loot until its
            achievement is earned. It is Mythic: it deals 1000
            damage to the enemy squad and kills everyone on your squad except one, who is left at 1
            HP. Kenny's Respawn Token stays out of loot until Reach 500 skins is earned. It is Mythic.
            The next time a squad member would be eliminated, the token is consumed and they come
            back with 100 HP and no shield. Human Bill's Arc-Lightning Gun stays out of loot until
            you kill 100 bots. It is Mythic and has 2 uses. A squad member fires it for 60–100
            electric damage, and that same squad is shocked again on your next action. You can't
            flee until that shock lands. If they are
            eliminated on the action you fire it, the shock stops. Bots, players, and sweats
            are counted separately. A Stick of Truth is Mythic: while you carry it, the storm closes in around you, so
            shrinks and storm surges leave you in the zone. A rift can still throw you into the
            storm. A Port-a-Fortress is Legendary. Throw it in a fight to block damage for 5 actions.
            Each attack or other action spends one, and whatever is left comes down when the fight
            ends. A Port-a-Fort blocks enemy attacks for 3 actions, and a Port-a-Bunker for 2. Each
            action spends one, and whatever is left comes down when the fight ends. A Boogie Bomb makes the enemy dance
            for 2 rounds (they deal no damage); each squad member has a 10% chance to dance too.
            Airbending is a 10-charge rift. Using it pulls the squad out of a fight immediately.
            A Bush still makes you harder to spot, and it also blocks one sniper shot, then it's
            used up. A Kneecapper stays out of loot until you kill 20 enemies in one Trail match.
            Sweats, turbo sweats, bots, and players all count. A Kneecapper is a Leekcapper 10% of
            the time. Same swing. A Chug Jug stays out of chests and boss loot until you defeat 1000
            players. Pack on the trail
            screen opens your inventory (with item art) and the players list. Living players show
            up once you have seen them. The results screen also lists players still alive that you
            never met. Every player who dies is listed, even if you never met them, with their
            placement and how they died.
          </li>
          <li>
            <strong>Lobby</strong> — before you drop, 95 other players spawn with unique skins in
            squads of 4 (plus one squad of 3). Squads are themed when a series has enough skins
            (Marvel, Star Wars, Fishies, Joneseys, Ravens, Kitties, Team Leaders, Knights, Billiard
            Warriors, Forestry, and the rest). Each squad is Sweats, Players, or Bots. You can still
            run into solos, duos, and trios that split off those squads — but if they ambush you, the
            whole living squad piles in. Random deaths hit the lobby
            every turn. Early on those are usually bots, and sweats almost never drop until the
            lobby is thin. Off-screen, bots are killed by players or sweats. Players and sweats are
            killed by sweats. Some of those deaths are in the Storm instead. The number of players
            picked off each turn stays the same. A squad that already lost someone is more likely to
            lose another, and a solo is much more likely to be the one who dies than someone in a duo,
            trio, or full squad. That starts from the first turn. A bot who is still with a full squad
            is more likely to die than a solo player or a solo sweat. Other bots and players get picked
            off harder than sweats. Solos are not cleared all at once, but fewer of them are left by the
            final 10. Third-partying puts both
            full squads on screen. Each round you pick a side to shoot. Their health bar is one
            chunk per living player, and emptying a chunk kills that player even if you flee.
            Those squads also shoot each other.
          </li>
          <li>
            <strong>Choice events</strong> — between turns you may get a decision: check a noisy
            bush (loot or a camping solo), answer a solo teaming wave (free elim, or 70% item / 30%
            betrayal — teaming stops in the final 10), crack a locked vault (2 turns for a guaranteed
            rare; the Storm hits once on each of those turns, not the turn you start), jump a sky rift
            (closer to zone or dropped in danger), or
            hop in a car (70% massive ambush on the next squad and farther from the Storm, 30%
            explosion for 100 damage each).
          </li>
          <li>
            <strong>Overrides</strong> — unlocked by playing 5 Trail games. A separate set of events that change the rest of the run.
            Each one starts with “Override Activated:”. Only one Override can happen in a run. Big Head mode
            doubles damage enemies take and damage your squad takes. Healing Overdrive fills your
            squad’s HP and shields, then doubles enemy health. Each round, your squad gains 30 HP and
            30 shield. Faster Storm eliminates players
            faster, is more likely to leave you on the edge or in the Storm, and off-screen deaths
            are more likely to say the player died in the Storm. Big Boom doubles
            fall damage, and explosions have a high chance to eliminate an enemy player.
          </li>
          <li>
            <strong>Final 10</strong> — once 10 players are left, other squads still lose players, but
            much more slowly, until one other squad is left besides yours. The largest squad, usually
            sweats, only has a 2% chance to lose a player on those drops. Teaming offers stop, and
            third-party fights stop too. Most solos have already been picked off, so you usually meet
            whoever is left in a duo, trio, or squad. Other squads
            still go down if you attack them, or if they ambush you and you win the fight. Ambushes
            jump sharply for looting and resting. Booking it is a guaranteed ambush, unless a Launch
            Pad flies you over it, and anyone you run into usually shoots first. Safer route still
            only takes the Storm tick.
          </li>
        </ul>
      </section>

      <section id="help-levels" className="help-section">
        <h2>Skin levels</h2>
        <p>
          Bet skins earn XP from tournament place at the end of a betting run. Super bets earn double
          XP. Hard Mode doubles XP again, in Betting and on Battle Bus Trail.
        </p>
        <ul>
          <li>1st place: 200 XP</li>
          <li>2nd–4th: 100 XP</li>
          <li>5th–7th: 50 XP</li>
          <li>Everyone else who entered as a bet: 25 XP</li>
        </ul>
        <p>
          <strong>Battle Bus Trail</strong> awards skin XP to squad members after a ranked run
          (For Fun awards none):
        </p>
        <ul>
          <li>Survive the run: {TRAIL_SURVIVOR_XP} XP</li>
          <li>Fall during the run: {TRAIL_FALLEN_XP} XP</li>
          <li>Hard Mode: double both of those</li>
        </ul>
        <p>
          Levels go from 0 to {MAX_SKIN_LEVEL}. Level 1 costs 100 XP. Each next level costs 100 XP
          more than the one before it, so level 2 costs 200 (300 total) and level 3 costs 300 (600
          total). Totals to reach each level: {LEVEL_XP_THRESHOLDS.slice(1).join(', ')}.
        </p>
        <p>
          Higher levels permanently add dice (★) in Simulate / Betting, even when the skin is not a
          bet or super bet:
        </p>
        <ul>
          <li>
            <strong>Level 2+</strong> — +1 die
          </li>
          <li>
            <strong>Level 4+</strong> — +2 dice total
          </li>
          <li>
            <strong>Level 5+</strong> — +3 dice total
          </li>
          <li>
            <strong>Level 10</strong> — +4 dice total
          </li>
        </ul>
        <p>Higher levels also set a floor on each d100 in Simulate / Betting. A roll under that floor is discarded and rolled again:</p>
        <ul>
          <li>
            <strong>Levels 1–4</strong> — reroll 1–5
          </li>
          <li>
            <strong>Levels 5–9</strong> — reroll 1–10
          </li>
          <li>
            <strong>Level 10</strong> — reroll 1–20
          </li>
        </ul>
        <p>Battle Bus Trail bonuses also scale with skin level:</p>
        <ul>
          <li>
            <strong>Level 1+</strong> — take 5% less Storm damage
          </li>
          <li>
            <strong>Each level</strong> — deal 0.1× more fight damage, from 1.1× at level 1 to 2× at
            level 10
          </li>
          <li>
            <strong>Level 4+</strong> — take 5% less damage from fights
          </li>
          <li>
            <strong>Level 5+</strong> — gold border
          </li>
          <li>
            <strong>Level 10</strong> — rainbow border
          </li>
        </ul>
        <p>Check a skin’s level and XP in the Skin Catalogue.</p>
      </section>

      <footer className="catalogue-footer">
        <button type="button" className="danger-button" onClick={() => setShowDeleteConfirm(true)}>
          Delete All Data
        </button>
      </footer>
      {showDeleteConfirm ? (
        <DeleteAllDataConfirm
          onConfirm={() => {
            setShowDeleteConfirm(false);
            onDeleteAllData?.();
          }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      ) : null}
    </div>
  );
}

function DeleteAllDataConfirm({ onConfirm, onCancel }) {
  return (
    <div className="modal-overlay" role="presentation" onClick={onCancel}>
      <div
        className="modal-dialog"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-all-data-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="delete-all-data-title">Are you sure?</h2>
        <p>
          This permanently deletes everything: discovered skins, weebucks, shop unlocks, sidekicks,
          loading screens, achievements, skin levels, Betting saves, and resets hangman attempts and
          daily betting runs.
        </p>
        <div className="modal-actions">
          <button type="button" className="secondary-button" onClick={onCancel}>
            No
          </button>
          <button type="button" className="danger-button" onClick={onConfirm}>
            Yes
          </button>
        </div>
      </div>
    </div>
  );
}
