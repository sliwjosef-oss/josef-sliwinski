import { useEffect, useMemo, useState } from 'react';

export default function LoadingCatalogue({
  screens = [],
  ownedLoadingScreenIds = [],
  onBack,
  onOpenSidekicks,
}) {
  const [openId, setOpenId] = useState(null);
  const ownedIds = useMemo(() => new Set(ownedLoadingScreenIds), [ownedLoadingScreenIds]);
  const open = screens.find((screen) => screen.id === openId && ownedIds.has(screen.id)) || null;
  const ownedCount = screens.filter((screen) => ownedIds.has(screen.id)).length;

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpenId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="skin-catalogue">
      <header className="catalogue-header">
        <h1>Loading Catalogue</h1>
        <p className="discovery-count">
          {ownedCount} / {screens.length} loading screens
        </p>
        <button type="button" className="secondary-button catalogue-back-button" onClick={onBack}>
          Back to Hangman
        </button>
      </header>

      <div className="catalogue-scroll" tabIndex={0} aria-label="Loading catalogue list">
        <div className="catalogue-grid">
          {screens.map((screen) => {
            const owned = ownedIds.has(screen.id);
            const card = (
              <>
                <span className="catalogue-number">{screen.number}.</span>
                <div className="catalogue-image-wrap">
                  <img
                    src={screen.icon}
                    alt={owned ? screen.name : ''}
                    className={owned ? 'catalogue-image' : 'catalogue-silhouette sidekick-silhouette'}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    aria-hidden={owned ? undefined : true}
                  />
                </div>
                <p className="catalogue-name">{owned ? screen.name : '?'}</p>
              </>
            );
            if (!owned) {
              return (
                <article key={screen.id} className="catalogue-card hidden loading-screen-card">
                  {card}
                </article>
              );
            }
            return (
              <button
                key={screen.id}
                type="button"
                className="catalogue-card revealed loading-screen-card"
                onClick={() => setOpenId(screen.id)}
              >
                {card}
              </button>
            );
          })}
        </div>
      </div>

      <nav className="catalogue-sort-bar catalogue-sort-bar--single" aria-label="Loading catalogue actions">
        <button type="button" className="catalogue-sort-button" onClick={onOpenSidekicks}>
          Sidekick Catalogue
        </button>
      </nav>

      {open ? (
        <div className="loading-screen-lightbox" role="dialog" aria-modal="true" aria-label={open.name}>
          <button
            type="button"
            className="loading-screen-close"
            onClick={() => setOpenId(null)}
            aria-label="Close"
          >
            ×
          </button>
          <img src={open.full} alt={open.name} referrerPolicy="no-referrer" />
        </div>
      ) : null}
    </div>
  );
}
