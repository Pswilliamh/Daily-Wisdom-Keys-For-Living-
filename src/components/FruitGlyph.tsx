import React from 'react';
import type { DailySlot } from '../types/wisdom';

interface FruitGlyphProps {
  fruitId: number;
  slot?: DailySlot;
  size?: 'sm' | 'md' | 'lg';
  matured?: boolean;
}

/**
 * Custom botanical emblem for each of the 12 Tree of Life Fruits.
 * - Morning (1, 4, 7, 10) -> Luminous Gold (#F5C542 / #B45309) · Area of Insight
 * - Afternoon (2, 5, 8, 11) -> Stream Cyan (#38BDF8 / #0369A1) · Area of Responsibility
 * - Evening (3, 6, 9, 12) -> Harvest Emerald & Sovereign Crown (#34D399 / #15803D) · Area of Maturity
 */
export const FruitGlyph: React.FC<FruitGlyphProps> = ({
  fruitId,
  slot,
  size = 'md',
  matured = false,
}) => {
  const effectiveSlot: DailySlot =
    slot || (fruitId % 3 === 1 ? 'morning' : fruitId % 3 === 2 ? 'afternoon' : 'evening');

  const isTwelfth = fruitId === 12;

  const dims =
    size === 'sm'
      ? 'w-7 h-7'
      : size === 'lg'
        ? 'w-12 h-12'
        : 'w-9 h-9';

  const colorClasses = isTwelfth
    ? 'text-[#B45309] dark:text-[#F5C542] border-[#B45309]/50 dark:border-[#F5C542]/70 bg-[#FEF3C7]/70 dark:bg-[#2A2310]'
    : effectiveSlot === 'morning'
      ? 'text-[#B45309] dark:text-[#F5C542] border-[#D97706]/40 dark:border-[#F5C542]/45 bg-[#FEF3C7]/50 dark:bg-[#2A2310]/80'
      : effectiveSlot === 'afternoon'
        ? 'text-[#0369A1] dark:text-[#38BDF8] border-[#0284C7]/40 dark:border-[#38BDF8]/45 bg-[#E0F2FE]/60 dark:bg-[#0C253D]/80'
        : 'text-[#15803D] dark:text-[#34D399] border-[#16A34A]/40 dark:border-[#34D399]/45 bg-[#DCFCE7]/60 dark:bg-[#0A261E]/80';

  const renderBotanicalPath = () => {
    switch (fruitId) {
      case 1: // Golden Fig of Foundation
        return (
          <>
            <path d="M12 3c-1.5 2.5-5 4.8-5 9.2A5 5 0 0 0 12 17a5 5 0 0 0 5-4.8C17 7.8 13.5 5.5 12 3Z" />
            <path d="M12 17v4M9 21h6" />
          </>
        );
      case 2: // Olive Cluster of Stewardship
        return (
          <>
            <path d="M4 19C8 15 14 9 20 5" />
            <ellipse cx="9" cy="11" rx="2.4" ry="3.2" transform="rotate(-25 9 11)" />
            <ellipse cx="15" cy="14" rx="2.4" ry="3.2" transform="rotate(25 15 14)" />
          </>
        );
      case 3: // Pomegranate of Vitality
        return (
          <>
            <path d="M9.5 4.5 11 6l1-2 1 2 1.5-1.5-.5 2.5a6.5 6.5 0 1 1-4 0l-.5-2.5Z" />
            <circle cx="10.5" cy="13" r="0.9" fill="currentColor" />
            <circle cx="13.5" cy="13" r="0.9" fill="currentColor" />
            <circle cx="12" cy="15.5" r="0.9" fill="currentColor" />
          </>
        );
      case 4: // Citrus Prism of Discernment
        return (
          <>
            <circle cx="12" cy="13" r="6.5" />
            <path d="M12 6.5v13M5.5 13h13M7.4 8.4l9.2 9.2M16.6 8.4l-9.2 9.2" />
            <path d="M12 3.5c1.5 0 2.8.8 3.2 2" />
          </>
        );
      case 5: // Cedar Cone of Resilience
        return (
          <>
            <path d="M12 3 7 10h10L12 3Z" />
            <path d="M12 7 6 15h12L12 7Z" />
            <path d="M12 11 5.5 19h13L12 11Z" />
            <path d="M12 19v2.5" />
          </>
        );
      case 6: // Almond Blossom of Creation
        return (
          <>
            <path d="M12 4c3.5 3 5.5 6.2 5.5 9.2A5.5 5.5 0 0 1 12 18.8a5.5 5.5 0 0 1-5.5-5.6C6.5 10.2 8.5 7 12 4Z" />
            <path d="M12 7.5v8M9.5 11.5 12 14l2.5-2.5" />
          </>
        );
      case 7: // Lotus Calyx of Stillness
        return (
          <>
            <path d="M12 5c2.2 3 3.2 6.2 3.2 9.5 0 2-1.4 3.5-3.2 3.5s-3.2-1.5-3.2-3.5C8.8 11.2 9.8 8 12 5Z" />
            <path d="M8.8 15C5.8 14.5 4 12.2 4 9.5c2.5.4 4.5 2 5.2 4.5" />
            <path d="M15.2 15c3-.5 4.8-2.8 4.8-5.5-2.5.4-4.5 2-5.2 4.5" />
          </>
        );
      case 8: // Twin Vine Cluster of Relationships
        return (
          <>
            <path d="M7 5c3 0 5 2 5 5M17 5c-3 0-5 2-5 5v2" />
            <circle cx="9.5" cy="12.5" r="2.1" />
            <circle cx="14.5" cy="12.5" r="2.1" />
            <circle cx="12" cy="16.5" r="2.1" />
          </>
        );
      case 9: // Lionheart Acorn of Courage
        return (
          <>
            <path d="M7 10c0-2.5 2.2-4.2 5-4.2s5 1.7 5 4.2H7Z" />
            <path d="M8 10v3.2c0 3 1.8 5.4 4 6.6 2.2-1.2 4-3.6 4-6.6V10" />
            <path d="M12 3.5v2.3" />
          </>
        );
      case 10: // Honeycomb Sheaf of Generosity
        return (
          <>
            <polygon points="12,4 17,7 17,13 12,16 7,13 7,7" />
            <path d="M12 16v5M8.5 19.5 12 17.5l3.5 2" />
          </>
        );
      case 11: // Perennial Date Palm of Legacy
        return (
          <>
            <path d="M12 20V8" />
            <path d="M12 9c-2.8-2.5-6-2.5-8-.5 2.2 0 4.8.8 8 3" />
            <path d="M12 9c2.8-2.5 6-2.5 8-.5-2.2 0-4.8.8-8 3" />
            <circle cx="10" cy="13.5" r="1.2" fill="currentColor" />
            <circle cx="14" cy="13.5" r="1.2" fill="currentColor" />
          </>
        );
      case 12: // Crown Fruit of the Tree of Life (Sovereign Source)
      default:
        return (
          <>
            <path d="M5 10.5 8 6l4 3.5L16 6l3 4.5-1.5 7.5h-11L5 10.5Z" />
            <circle cx="12" cy="14" r="2.2" />
            <path d="M12 2.5v2" />
          </>
        );
    }
  };

  return (
    <span
      className={`inline-flex items-center justify-center border shrink-0 select-none ${dims} ${colorClasses} ${
        matured ? 'ring-1 ring-[#16A34A] dark:ring-[#34D399]' : ''
      }`}
      title={`Fruit ${fruitId} of 12`}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={size === 'sm' ? 'w-4 h-4' : size === 'lg' ? 'w-6 h-6' : 'w-5 h-5'}
        aria-hidden="true"
      >
        {renderBotanicalPath()}
      </svg>
    </span>
  );
};
