import React, { useCallback, useRef, useState } from 'react';
import { DECK_CARDS, DECK_MARQUEE_ROWS, LandingViewId } from '../data/landingContent';

interface ServiceCardDeckProps {
  onNavigate: (view: LandingViewId, anchor?: string) => void;
}

export const ServiceCardDeck: React.FC<ServiceCardDeckProps> = ({ onNavigate }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const total = DECK_CARDS.length;

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    pointerStartX.current = e.clientX;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    pointerStartX.current = null;
    if (dx > 50) {
      goPrev();
    } else if (dx < -50) {
      goNext();
    }
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <section
      className="deck-showcase"
      aria-label="Featured US launch services"
      tabIndex={0}
      onKeyDown={handleKeyDown}
    >
      {/* Faint giant scrolling background marquee bands */}
      <div className="deck-bg-marquee" aria-hidden="true">
        {DECK_MARQUEE_ROWS.map((row, rowIdx) => (
          <div
            key={rowIdx}
            className={`deck-bg-row${row.reverse ? ' is-reverse' : ''}`}
          >
            <div className="deck-bg-track">
              <span>{row.text}</span>
              <span>{row.text}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Centered tilted dark card deck */}
      <div
        className="deck-stage"
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
      >
        {DECK_CARDS.map((card, idx) => {
          const offset = (idx - activeIndex + total) % total;
          const isFront = offset === 0;
          const positionClass =
            offset === 0
              ? 'pos-0'
              : offset === 1
              ? 'pos-1'
              : offset === 2
              ? 'pos-2'
              : 'pos-3';

          return (
            <article
              key={card.id}
              className={`deck-card ${positionClass}`}
              aria-hidden={!isFront}
              onClick={() => {
                if (!isFront) {
                  setActiveIndex(idx);
                }
              }}
            >
              <div className="deck-card-top">
                <span className="deck-card-tag">{card.tag}</span>
                <span className="deck-card-price">{card.price}</span>
              </div>

              <div className="deck-card-body">
                <h3>{card.title}</h3>
                <p>{card.description}</p>
              </div>

              <div className="deck-card-footer">
                <span className="deck-card-timing">{card.timing}</span>
                <a
                  href={card.anchor ? `#${card.anchor}` : `#p-${card.targetView}`}
                  tabIndex={isFront ? 0 : -1}
                  className="deck-card-cta"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onNavigate(card.targetView, card.anchor);
                  }}
                >
                  {card.cta} →
                </a>
              </div>
            </article>
          );
        })}
      </div>

      {/* Pagination controls */}
      <div className="deck-controls">
        <button
          type="button"
          className="deck-arrow"
          aria-label="Previous service"
          onClick={goPrev}
        >
          ←
        </button>
        <span className="deck-counter" aria-live="polite">
          {formattedCurrent} / {formattedTotal}
        </span>
        <button
          type="button"
          className="deck-arrow"
          aria-label="Next service"
          onClick={goNext}
        >
          →
        </button>
      </div>
    </section>
  );
};
