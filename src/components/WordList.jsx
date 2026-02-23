import { memo, useCallback, useMemo } from 'react';

/**
 * WordItem component - Memoized for performance
 * Only re-renders when its specific word or foundWords change
 */
const WordItem = memo(({ word, isFound }) => (
  <li
    className="flex items-center gap-2 px-3 py-2 rounded-lg font-semibold text-xs sm:text-sm transition-all duration-300 cursor-default"
    style={{
      background: isFound ? 'rgba(16,185,129,0.08)' : 'rgba(15,23,42,0.6)',
      border: isFound ? '1px solid rgba(52,211,153,0.2)' : '1px solid rgba(30,41,59,0.8)',
      color: isFound ? '#6ee7b7' : '#64748b',
      textDecoration: isFound ? 'line-through' : 'none',
      textDecorationColor: isFound ? 'rgba(52,211,153,0.4)' : 'transparent',
    }}
  >
    <span
      className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center text-xs"
      style={{
        background: isFound ? 'rgba(52,211,153,0.15)' : 'rgba(30,41,59,0.9)',
        border: isFound ? '1px solid rgba(52,211,153,0.4)' : '1px solid rgba(51,65,85,0.6)',
        color: isFound ? '#34d399' : '#334155',
        fontSize: '9px',
        fontWeight: 900,
      }}
    >
      {isFound ? '✓' : '·'}
    </span>
    <span className="tracking-wide">{word.toUpperCase()}</span>
  </li>
));

WordItem.displayName = 'WordItem';

function WordList({ words, foundWords }) {
  /**
   * Check if a word has been found
   * foundWords is a Set containing uppercase word strings
   */
  const isWordFound = useCallback(
    (word) => foundWords.has(word.toUpperCase()),
    [foundWords]
  );

  // Memoize progress percentage
  const progressPercentage = useMemo(
    () => (foundWords.size / words.length) * 100,
    [foundWords.size, words.length]
  );

  // Memoize word items
  const wordItems = useMemo(
    () =>
      words.map((word, index) => (
        <WordItem
          key={index}
          word={word}
          isFound={isWordFound(word)}
        />
      )),
    [words, isWordFound]
  );

  // Memoize completion flag
  const isComplete = useMemo(
    () => foundWords.size === words.length,
    [foundWords.size, words.length]
  );

  return (
    <div className="w-full h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-0.5 h-5 rounded-full" style={{ background: 'linear-gradient(to bottom, #06b6d4, #818cf8)' }} />
        <h2 className="text-xs uppercase tracking-[0.2em] font-bold" style={{ color: '#475569' }}>
          Word List
        </h2>
        <div className="flex-1 h-px" style={{ background: 'rgba(30,41,59,0.8)' }} />
        <span className="text-xs font-bold font-mono" style={{ color: '#334155' }}>
          {foundWords.size}/{words.length}
        </span>
      </div>

      {/* Word List Container */}
      <div className="flex-1 rounded-2xl overflow-hidden" style={{ background: 'rgba(2,6,23,0.95)', border: '1px solid rgba(30,41,59,0.9)' }}>
        {/* Scrollable words */}
        <div className="p-3 overflow-y-auto" style={{ maxHeight: '340px' }}>
          <ul className="grid grid-cols-1 gap-1">
            {wordItems}
          </ul>
        </div>

        {/* Progress section */}
        <div className="px-3 pb-3 pt-2" style={{ borderTop: '1px solid rgba(15,23,42,0.9)' }}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs uppercase tracking-widest font-semibold" style={{ color: '#1e293b' }}>Progress</span>
            <span className="text-xs font-bold" style={{ color: '#34d399' }}>{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full rounded-full overflow-hidden" style={{ height: '4px', background: 'rgba(15,23,42,0.9)' }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${progressPercentage}%`,
                background: 'linear-gradient(90deg, #06b6d4, #818cf8)',
                boxShadow: progressPercentage > 0 ? '0 0 8px rgba(6,182,212,0.5)' : 'none',
              }}
            />
          </div>
        </div>
      </div>

      {/* Completion badge */}
      {isComplete && (
        <div
          className="mt-3 p-3 rounded-xl text-center"
          style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(52,211,153,0.25)', animation: 'slideIn 0.4s ease-out' }}
        >
          <p className="font-bold text-xs tracking-wide" style={{ color: '#34d399' }}>✦ All Words Found ✦</p>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}

export default memo(WordList);
