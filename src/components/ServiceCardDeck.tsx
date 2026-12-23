import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DECK_CARDS, DECK_MARQUEE_ROWS, LandingViewId } from '../data/landingContent';

interface ServiceCardDeckProps {
  onNavigate: (view: LandingViewId, anchor?: string) => void;
  onScrollTo?: (y: number) => void;
}

// Compute where inside the scroll track each card dwells comfortably.
// Must match the easing breakpoints used by ScrollTrigger in LandingPage.tsx.
export const DECK_DWELL_STOPS = [0, 0.34, 0.67, 1];

export const ServiceCardDeck: React.FC<ServiceCardDeckProps> = ({
  onNavigate,
  onScrollTo,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isScrollMode, setIsScrollMode] = useState(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef<HTMLSpanElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const pointerStartX = useRef<number | null>(null);

  const total = DECK_CARDS.length;

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setIsScrollMode(!reduced);
  }, []);

  // Listen for custom active-index updates emitted by ScrollTrigger so React
  // doesn't re-render on every scroll frame.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const handleIndexEvent = (e: Event) => {
      const next = (e as CustomEvent<number>).detail;
      if (typeof next === 'number' && next >= 0 && next < total) {
        setActiveIndex((prev) => (prev === next ? prev : next));
      }
    };
    track.addEventListener('deckindex', handleIndexEvent);
    return () => track.removeEventListener('deckindex', handleIndexEvent);
  }, [total]);

  const jumpToIndex = useCallback(
    (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(total - 1, targetIdx));
      if (!isScrollMode) {
        setActiveIndex(clamped);
        return;
      }
      const track = trackRef.current;
      if (!track) {
        setActiveIndex(clamped);
        return;
      }
      const rect = track.getBoundingClientRect();
      const trackTop = rect.top + window.scrollY;
      const scrollable = Math.max(0, track.offsetHeight - window.innerHeight);
      const stop = DECK_DWELL_STOPS[clamped] ?? clamped / Math.max(1, total - 1);
      const destinationY = trackTop + scrollable * stop;

      if (onScrollTo) {
        onScrollTo(destinationY);
      } else {
        window.scrollTo({ top: destinationY, behavior: 'smooth' });
      }
    },
    [isScrollMode, onScrollTo, total]
  );

  const goPrev = useCallback(() => {
    jumpToIndex(activeIndex - 1);
  }, [activeIndex, jumpToIndex]);

  const goNext = useCallback(() => {
    jumpToIndex(activeIndex + 1);
  }, [activeIndex, jumpToIndex]);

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

  const handlePointerMoveSection = (e: React.PointerEvent<HTMLElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const el = stageRef.current;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!el || !rect) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--deck-mx', `${(nx * 9).toFixed(2)}deg`);
    el.style.setProperty('--deck-my', `${(-ny * 7).toFixed(2)}deg`);
  };

  const handlePointerLeaveSection = () => {
    const el = stageRef.current;
    if (!el) return;
    el.style.setProperty('--deck-mx', '0deg');
    el.style.setProperty('--deck-my', '0deg');
  };

  const formattedCurrent = String(activeIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <div ref={trackRef} className="deck-scroll-track">
      <section
        ref={sectionRef}
        className={`deck-showcase${isScrollMode ? ' is-scroll-deck' : ''}`}
        aria-label="Featured US launch services"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerMove={handlePointerMoveSection}
        onPointerLeave={handlePointerLeaveSection}
      >
        {/* Faint giant scrolling background marquee bands */}
        <div className="deck-bg-marquee" aria-hidden="true">
          {DECK_MARQUEE_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className={`deck-bg-row${row.reverse ? ' is-reverse' : ''}`}
            >
              <div className="deck-bg-parallax">
                <div className="deck-bg-track">
                  <span>{row.text}</span>
                  <span>{row.text}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Centered pinned 3D card deck that swipes through on scroll */}
        <div
          ref={stageRef}
          className="deck-stage"
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
        >
          {DECK_CARDS.map((card, idx) => {
            const offset = (idx - activeIndex + total) % total;
            const isFront = idx === activeIndex;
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
                data-deck-card={idx}
                className={`deck-card ${positionClass}${isFront ? ' is-front' : ''}`}
                aria-hidden={!isFront}
                onClick={() => {
                  if (!isFront) {
                    jumpToIndex(idx);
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

        {/* Pagination controls + scroll progress rail */}
        <div className="deck-controls">
          <div className="deck-controls-row">
            <button
              type="button"
              className="deck-arrow"
              aria-label="Previous card"
              disabled={isScrollMode && activeIndex === 0}
              onClick={goPrev}
            >
              ←
            </button>
            <span ref={counterRef} className="deck-counter" aria-live="polite">
              {formattedCurrent} / {formattedTotal}
            </span>
            <button
              type="button"
              className="deck-arrow"
              aria-label="Next card"
              disabled={isScrollMode && activeIndex === total - 1}
              onClick={goNext}
            >
              →
            </button>
          </div>
          <div className="deck-progress" aria-hidden="true">
            <div
              ref={progressRef}
              className="deck-progress-fill"
              style={
                !isScrollMode
                  ? { transform: `scaleX(${(activeIndex + 1) / total})` }
                  : undefined
              }
            />
          </div>
          <span className="deck-scroll-hint">Scroll to swipe cards</span>
        </div>
      </section>
    </div>
  );
};
