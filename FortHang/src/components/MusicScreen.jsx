import { useEffect, useState } from 'react';
import {
  MENU_TRACKS,
  getMenuTrackId,
  getSelectableTracks,
  isMenuMuted,
  isMenuShuffleOn,
  setMenuMuted,
  setMenuShuffle,
  setMenuTrack,
  subscribeMenuMusic,
} from '../audio/menuMusic';
import { hasAchievement } from '../utils/achievementStore';

export default function MusicScreen({ onBack }) {
  const [, setRevision] = useState(0);

  useEffect(() => subscribeMenuMusic(() => setRevision((current) => current + 1)), []);

  const tracks = getSelectableTracks();
  const trackId = getMenuTrackId();
  const muted = isMenuMuted();
  const shuffleOn = isMenuShuffleOn();
  const canShuffle = hasAchievement('music-20');

  return (
    <div className="music-screen">
      <header className="catalogue-header">
        {canShuffle ? (
          <div className="header-actions music-shuffle-row">
            <button
              type="button"
              className={`secondary-button music-shuffle-button${shuffleOn ? ' is-on' : ''}`}
              aria-pressed={shuffleOn}
              onClick={() => setMenuShuffle(!shuffleOn)}
            >
              {shuffleOn ? 'Random on' : 'Randomize'}
            </button>
          </div>
        ) : null}
        <h1>Music</h1>
        <p className="subtitle">
          Music tracks collected: {tracks.length} / {MENU_TRACKS.length}
        </p>
        <p className="subtitle">
          {shuffleOn
            ? 'Songs are playing in a random order. When one ends, the next one starts.'
            : 'Choose the song that plays in the lobby. More songs can be unlocked in the Shop.'}
        </p>
        <div className="header-actions">
          <button type="button" className="secondary-button" onClick={onBack}>
            Back to Hangman
          </button>
          <button
            type="button"
            className={`secondary-button music-mute-button${muted ? ' is-muted' : ''}`}
            aria-pressed={muted}
            onClick={() => setMenuMuted(!muted)}
          >
            {muted ? 'Unmute' : 'Mute'}
          </button>
        </div>
      </header>

      <div className="catalogue-scroll" tabIndex={0} aria-label="Lobby songs">
        <ul className="music-song-list">
          {tracks.map((track) => {
            const selected = track.id === trackId;
            return (
              <li key={track.id}>
                <button
                  type="button"
                  className={`music-song${selected ? ' is-current' : ''}`}
                  aria-pressed={selected}
                  onClick={() => setMenuTrack(track.id)}
                >
                  <span>{track.label}</span>
                  {selected ? <span className="music-song-state">{muted ? 'Muted' : 'Playing'}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
