import { useEffect, useState } from 'react';
import {
  DAILY_LOGIN_BONUS,
  claimDailyLoginBonus,
  formatCountdown,
  getDailyGuessLimit,
  getDailyGuessesRemaining,
  getMsUntilNextGuess,
  guessDayKey,
  loadEconomy,
  refreshGuessStock,
} from '../utils/economy';

export default function GuessStatus({ economy, onEconomyChange, className = '', showResetHint = true }) {
  const remaining = getDailyGuessesRemaining(economy);
  const limit = getDailyGuessLimit(economy);
  const [msLeft, setMsLeft] = useState(() => getMsUntilNextGuess(economy));
  const refilling = remaining < limit;

  useEffect(() => {
    const tick = () => {
      const regen = refreshGuessStock(economy);
      const next = regen.changed ? regen.economy : economy;
      if (regen.changed) onEconomyChange?.(regen.economy);
      setMsLeft(getMsUntilNextGuess(next));
      if (guessDayKey() !== next?.dailyLogin?.dayKey) {
        const result = claimDailyLoginBonus(loadEconomy());
        onEconomyChange?.(result.economy);
        if (result.ok) {
          window.alert(`Daily login bonus: +${DAILY_LOGIN_BONUS} weebucks!`);
        }
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [economy, onEconomyChange]);

  return (
    <div className={`guess-status ${className}`.trim()}>
      <p className="discovery-count guess-status-line">
        Attempts: <strong>{remaining}</strong>
        {remaining <= limit ? ` / ${limit}` : ''}
        {' · '}
        {Number(economy.points) || 0} weebucks
      </p>
      {showResetHint && refilling ? (
        <p className="guess-reset-countdown" role="status">
          Next attempt in <strong>{formatCountdown(msLeft)}</strong>
        </p>
      ) : null}
      {showResetHint && !refilling ? (
        <p className="guess-reset-hint">Attempts are full. One attempt per skin (win or lose).</p>
      ) : null}
    </div>
  );
}
