import React, { useId } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

export interface FluidProgressBarProps {
  /** Total number of segments/steps */
  totalSteps: number;
  /** 0-indexed current active step */
  currentIndex: number;
  /** True when the entire flow/formation is 100% finished */
  completedAll?: boolean;
  /** Optional concise step labels rendered beneath the segments */
  labels?: string[];
  /** Optional click handler when clicking the left droplet arrow */
  onPrev?: () => void;
  /** Optional click handler when clicking the right droplet arrow */
  onNext?: () => void;
  /** Optional click handler when clicking a specific segment */
  onSelectStep?: (index: number) => void;
  /** Allow jumping back to earlier/current segments only unless false */
  canSelectStep?: (index: number) => boolean;
  /** Optional class name wrapper */
  className?: string;
}

/**
 * Slim organic teardrop-flared segmented progress bar inspired by fluid fintech rails.
 * Bar track is ultra-thin (4px) with seamless concave necks into 24px arrow caps.
 */
export const FluidProgressBar: React.FC<FluidProgressBarProps> = ({
  totalSteps,
  currentIndex,
  completedAll = false,
  labels,
  onPrev,
  onNext,
  onSelectStep,
  canSelectStep,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const leftGradId = `fluid_left_${uid}`;
  const rightGradId = `fluid_right_${uid}`;

  const safeTotal = Math.max(2, totalSteps);
  const clampedIndex = Math.max(0, Math.min(safeTotal - 1, currentIndex));

  const leftActive = completedAll || clampedIndex >= 0;
  const rightActive = completedAll;
  const canGoPrev = Boolean(onPrev && clampedIndex > 0);
  const canGoNext = Boolean(onNext && clampedIndex < safeTotal - 1);

  return (
    <div className={`w-full select-none ${className}`}>
      {/* Slim Organic Droplet Rail (height 24px caps, 4px track = ultra-thin) */}
      <div className="flex items-center w-full">
        {/* Left Flared Droplet Cap (←) */}
        <button
          type="button"
          onClick={onPrev}
          disabled={!canGoPrev}
          aria-label="Previous step"
          className={`relative shrink-0 w-[34px] h-[24px] flex items-center justify-start focus:outline-none ${
            canGoPrev ? 'cursor-pointer hover:opacity-90 active:scale-95 transition-transform' : 'cursor-default'
          }`}
        >
          <svg
            viewBox="0 0 34 24"
            className="w-[34px] h-[24px] block overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={leftGradId} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#BEB6FF" />
                <stop offset="48%" stopColor="#7EA5FF" />
                <stop offset="100%" stopColor="#0E8EFF" />
              </linearGradient>
            </defs>
            <path
              d="M 12 0 A 12 12 0 1 0 12 24 C 19.5 24 23.5 14 34 14 L 34 10 C 23.5 10 19.5 0 12 0 Z"
              fill={leftActive ? `url(#${leftGradId})` : '#DCE6F3'}
            />
          </svg>
          <ArrowLeft
            className={`absolute left-[6px] top-1/2 -translate-y-1/2 w-[12px] h-[12px] ${
              leftActive ? 'text-white' : 'text-[#8495AC]'
            }`}
            strokeWidth={2.2}
          />
        </button>

        {/* Segmented Ultra-Thin Pill Bars (4px height) */}
        <div
          className="flex-1 flex items-center gap-[5px] -ml-[1px] -mr-[1px]"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={safeTotal}
          aria-valuenow={completedAll ? safeTotal : clampedIndex + 1}
        >
          {Array.from({ length: safeTotal }).map((_, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === safeTotal - 1;
            const isDone = completedAll || idx < clampedIndex;
            const isCurrent = !completedAll && idx === clampedIndex;
            const selectable = Boolean(
              onSelectStep && (!canSelectStep || canSelectStep(idx))
            );

            // Corner rounding seamlessly joins first/last segments to the flared SVG necks
            const radiusClass = isFirst
              ? 'rounded-r-full'
              : isLast
              ? 'rounded-l-full'
              : 'rounded-full';

            // Partial fill for active in-progress segment matching the reference aesthetic
            const fillPct = isDone ? 100 : isCurrent ? 58 : 0;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => selectable && onSelectStep?.(idx)}
                disabled={!selectable}
                aria-label={labels?.[idx] ? `Step ${idx + 1}: ${labels[idx]}` : `Step ${idx + 1}`}
                className={`relative flex-1 h-[4px] bg-[#DCE6F3]/90 overflow-hidden transition-all ${radiusClass} ${
                  selectable ? 'cursor-pointer hover:brightness-95' : 'cursor-default'
                }`}
              >
                <div
                  className={`h-full transition-all duration-500 ease-out ${
                    isFirst ? 'rounded-r-full' : isLast && fillPct === 100 ? 'rounded-l-full' : 'rounded-full'
                  }`}
                  style={{
                    width: `${fillPct}%`,
                    background: isDone
                      ? isFirst
                        ? 'linear-gradient(90deg, #0E8EFF 0%, #0077E6 100%)'
                        : 'linear-gradient(90deg, #0077E6 0%, #0095FF 100%)'
                      : 'linear-gradient(90deg, #0088FF 0%, #0058B8 100%)',
                  }}
                />
              </button>
            );
          })}
        </div>

        {/* Right Flared Droplet Cap (→) */}
        <button
          type="button"
          onClick={onNext}
          disabled={!canGoNext}
          aria-label="Next step"
          className={`relative shrink-0 w-[34px] h-[24px] flex items-center justify-end focus:outline-none ${
            canGoNext ? 'cursor-pointer hover:opacity-90 active:scale-95 transition-transform' : 'cursor-default'
          }`}
        >
          <svg
            viewBox="0 0 34 24"
            className="w-[34px] h-[24px] block overflow-visible"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={rightGradId} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#0095FF" />
                <stop offset="55%" stopColor="#6D9EFF" />
                <stop offset="100%" stopColor="#A5B4FC" />
              </linearGradient>
            </defs>
            <path
              d="M 22 0 A 12 12 0 1 1 22 24 C 14.5 24 10.5 14 0 14 L 0 10 C 10.5 10 14.5 0 22 0 Z"
              fill={rightActive ? `url(#${rightGradId})` : '#DCE6F3'}
            />
          </svg>
          <ArrowRight
            className={`absolute right-[6px] top-1/2 -translate-y-1/2 w-[12px] h-[12px] ${
              rightActive ? 'text-white' : 'text-[#8495AC]'
            }`}
            strokeWidth={2.2}
          />
        </button>
      </div>

      {/* Clean Optional Step Labels aligned beneath the segments */}
      {labels && labels.length === safeTotal && (
        <div
          className="grid gap-[5px] mt-2.5 px-[33px]"
          style={{ gridTemplateColumns: `repeat(${safeTotal}, minmax(0, 1fr))` }}
        >
          {labels.map((label, idx) => {
            const isDone = completedAll || idx < clampedIndex;
            const isCurrent = !completedAll && idx === clampedIndex;
            const selectable = Boolean(
              onSelectStep && (!canSelectStep || canSelectStep(idx))
            );
            return (
              <button
                key={label}
                type="button"
                onClick={() => selectable && onSelectStep?.(idx)}
                disabled={!selectable}
                className={`text-center leading-tight transition-colors ${
                  selectable ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <span
                  className={`block text-[11px] sm:text-[11.5px] font-medium truncate ${
                    isCurrent
                      ? 'text-[#0B62C4] font-semibold'
                      : isDone
                      ? 'text-[#121117]'
                      : 'text-[#9AA3B2]'
                  }`}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
