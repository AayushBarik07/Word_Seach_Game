import { useState, useEffect, useCallback, useMemo, useReducer } from 'react';
import WordGrid from './WordGrid';
import WordList from './WordList';
import { generateGrid } from '../utils/generateGrid';

// Game state reducer
const gameReducer = (state, action) => {
  switch (action.type) {
    case 'INIT_GAME':
      return {
        ...state,
        grid: action.payload.grid,
        wordPositions: action.payload.wordPositions,
        currentWords: action.payload.currentWords,
        foundWords: new Set(),
        timeElapsed: 0,
        score: 0,
        gameActive: true,
        isLoading: false,
      };
    case 'ADD_FOUND_WORD':
      return {
        ...state,
        foundWords: new Set([...state.foundWords, action.payload.word]),
        score: state.score + action.payload.points,
      };
    case 'UPDATE_TIME':
      return {
        ...state,
        timeElapsed: state.timeElapsed + 1,
      };
    case 'GAME_COMPLETE':
      return {
        ...state,
        gameActive: false,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: true,
      };
    default:
      return state;
  }
};

const initialGameState = {
  grid: [],
  wordPositions: {},
  foundWords: new Set(),
  currentWords: [],
  timeElapsed: 0,
  score: 0,
  gameActive: false,
  isLoading: true,
};

export default function GameBoard() {
  const [gameState, dispatch] = useReducer(gameReducer, initialGameState);

  // Word categories (memoized outside component would be better, but keeping here for structure)
  const wordCategories = useMemo(
    () => ({
      animals: [
        'TIGER',
        'ELEPHANT',
        'GIRAFFE',
        'ZEBRA',
        'LION',
        'BEAR',
        'DOLPHIN',
        'WHALE',
        'PENGUIN',
        'EAGLE',
        'CHEETAH',
        'KANGAROO',
      ],
      technology: [
        'JAVASCRIPT',
        'REACT',
        'PYTHON',
        'DATABASE',
        'ALGORITHM',
        'COMPONENT',
        'RENDER',
        'STATE',
        'PROPS',
        'HOOKS',
        'FUNCTION',
        'SELECTOR',
        'SERVER',
        'CLIENT',
      ],
      countries: [
        'FRANCE',
        'JAPAN',
        'CANADA',
        'BRAZIL',
        'INDIA',
        'MEXICO',
        'GERMANY',
        'SPAIN',
        'ENGLAND',
        'AUSTRALIA',
        'SWEDEN',
        'NORWAY',
      ],
    }),
    []
  );

  /**
   * Get a random subset of words from all categories
   * Returns 8-10 words randomly selected from all categories combined
   * Uses Fisher-Yates shuffle algorithm
   */
  const getRandomWords = useCallback(
    (min = 8, max = 10) => {
      const allWords = Object.values(wordCategories).flat();
      const count = Math.floor(Math.random() * (max - min + 1)) + min;

      const shuffled = [...allWords];
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      return shuffled.slice(0, count);
    },
    [wordCategories]
  );

  /**
   * Play a subtle success sound effect
   * Uses Web Audio API with graceful fallback
   */
  const playSuccessSound = useCallback(() => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // First tone: 600Hz
      oscillator.frequency.value = 600;
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.1);

      // Second tone: 800Hz
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(audioContext.destination);
      osc2.frequency.value = 800;
      gain2.gain.setValueAtTime(0.3, audioContext.currentTime + 0.15);
      gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.25);
      osc2.start(audioContext.currentTime + 0.15);
      osc2.stop(audioContext.currentTime + 0.25);
    } catch (e) {
      // Audio context not supported, silently fail
    }
  }, []);

  /**
   * Format time display (MM:SS)
   */
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  /**
   * Initialize or reinitialize the game
   * Generates new grid with random words in a separate effect
   */
  const initializeGame = useCallback(() => {
    dispatch({ type: 'SET_LOADING' });

    // Use setTimeout to allow UI to update with loading state
    setTimeout(() => {
      const randomWords = getRandomWords();
      const { grid: newGrid, wordPositions: positions } = generateGrid(
        randomWords,
        10
      );

      dispatch({
        type: 'INIT_GAME',
        payload: {
          grid: newGrid,
          wordPositions: positions,
          currentWords: randomWords,
        },
      });
    }, 300);
  }, [getRandomWords]);

  // Timer effect
  useEffect(() => {
    if (!gameState.gameActive) return;

    const timer = setInterval(() => {
      dispatch({ type: 'UPDATE_TIME' });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.gameActive]);

  // Initialize game on component mount
  useEffect(() => {
    initializeGame();
  }, []);

  const handleWordFound = useCallback(
    (selectedWord) => {
      const upperWord = selectedWord.toUpperCase();

      // Check if word exists and hasn't been found yet
      if (
        gameState.wordPositions[upperWord] &&
        !gameState.foundWords.has(upperWord)
      ) {
        const points = upperWord.length * 10;
        dispatch({ type: 'ADD_FOUND_WORD', payload: { word: upperWord, points } });
        playSuccessSound();

        // Check if game is complete
        if (gameState.foundWords.size + 1 === gameState.currentWords.length) {
          setTimeout(() => {
            dispatch({ type: 'GAME_COMPLETE' });
          }, 300);
        }
      }
    },
    [gameState.wordPositions, gameState.foundWords, gameState.currentWords.length, playSuccessSound]
  );

  const allWordsFound = useMemo(
    () => gameState.foundWords.size === gameState.currentWords.length,
    [gameState.foundWords.size, gameState.currentWords.length]
  );

  return (
    <div className="min-h-screen relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #060612 0%, #0d0d2b 45%, #060612 100%)' }}>

      {/* Subtle radial glow backdrops */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div style={{ position: 'absolute', top: '-20%', left: '50%', transform: 'translateX(-50%)', width: '80vw', height: '60vh', background: 'radial-gradient(ellipse, rgba(99,102,241,0.06) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-10%', left: '10%', width: '40vw', height: '40vh', background: 'radial-gradient(ellipse, rgba(6,182,212,0.04) 0%, transparent 70%)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '-10%', right: '10%', width: '40vw', height: '40vh', background: 'radial-gradient(ellipse, rgba(167,139,250,0.04) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-3 sm:px-6 py-5 sm:py-8">

        {/* ── Header ── */}
        <div className="text-center mb-6 sm:mb-8">
          <div className="inline-flex items-center gap-3 mb-2">
            <span className="text-2xl sm:text-3xl" style={{ filter: 'drop-shadow(0 0 8px rgba(6,182,212,0.7))' }}>🔍</span>
            <h1
              className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight"
              style={{ background: 'linear-gradient(90deg, #67e8f9 0%, #818cf8 50%, #c084fc 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}
            >
              Word Hunt
            </h1>
            <span className="text-2xl sm:text-3xl" style={{ filter: 'drop-shadow(0 0 8px rgba(192,132,252,0.7))' }}>✦</span>
          </div>
          <p className="text-slate-500 text-xs sm:text-sm tracking-widest uppercase mb-4">
            Drag to select · Horizontal · Vertical
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: 'rgba(251,146,60,0.08)', border: '1px solid rgba(251,146,60,0.2)', color: '#fb923c' }}>🐾 Animals</span>
            <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: 'rgba(129,140,248,0.08)', border: '1px solid rgba(129,140,248,0.2)', color: '#818cf8' }}>💻 Technology</span>
            <span className="text-xs px-3 py-1 rounded-full font-semibold" style={{ background: 'rgba(52,211,153,0.08)', border: '1px solid rgba(52,211,153,0.2)', color: '#34d399' }}>🌍 Countries</span>
          </div>
        </div>

        {/* ── Loading ── */}
        {gameState.isLoading && (
          <div className="flex justify-center items-center py-24">
            <div className="text-center">
              <div className="relative w-16 h-16 mx-auto mb-5">
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '2px solid rgba(6,182,212,0.15)' }} />
                <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', borderTop: '2px solid #06b6d4', animation: 'spin 0.9s linear infinite' }} />
                <div style={{ position: 'absolute', inset: '6px', borderRadius: '50%', borderTop: '2px solid #818cf8', animation: 'spin 1.4s linear infinite reverse' }} />
                <div style={{ position: 'absolute', inset: '12px', borderRadius: '50%', borderTop: '2px solid #c084fc', animation: 'spin 0.7s linear infinite' }} />
              </div>
              <p className="text-slate-500 text-xs tracking-widest uppercase font-semibold">Generating Puzzle…</p>
            </div>
          </div>
        )}

        {/* ── Stats Bar ── */}
        {!gameState.isLoading && (
          <div className="grid grid-cols-3 gap-2 sm:gap-4 mb-5 sm:mb-7 max-w-lg mx-auto" style={{ animation: 'slideDown 0.4s ease-out' }}>
            {[
              { label: 'Time', icon: '⏱', value: formatTime(gameState.timeElapsed), color: '#67e8f9', glow: 'rgba(6,182,212,0.4)', bg: 'rgba(6,182,212,0.05)', border: 'rgba(6,182,212,0.2)' },
              { label: 'Found', icon: '🔍', value: `${gameState.foundWords.size}/${gameState.currentWords.length}`, color: '#34d399', glow: 'rgba(52,211,153,0.4)', bg: 'rgba(52,211,153,0.05)', border: 'rgba(52,211,153,0.2)' },
              { label: 'Score', icon: '⭐', value: gameState.score, color: '#c084fc', glow: 'rgba(167,139,250,0.4)', bg: 'rgba(167,139,250,0.05)', border: 'rgba(167,139,250,0.2)' },
            ].map(({ label, icon, value, color, glow, bg, border }) => (
              <div key={label} className="rounded-xl p-3 sm:p-4 text-center relative overflow-hidden"
                style={{ background: bg, border: `1px solid ${border}` }}>
                <div style={{ position: 'absolute', inset: 0, background: `radial-gradient(circle at 50% -20%, ${glow.replace('0.4', '0.06')}, transparent 70%)` }} />
                <p className="text-slate-500 text-xs uppercase tracking-widest font-semibold mb-1">{icon} {label}</p>
                <p className="text-lg sm:text-2xl font-black font-mono relative z-10" style={{ color, textShadow: `0 0 20px ${glow}` }}>
                  {value}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* ── Game Area ── */}
        {!gameState.isLoading && gameState.currentWords.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6" style={{ animation: 'fadeIn 0.5s ease-out' }}>
            <div className="lg:col-span-1 order-2 lg:order-1">
              <WordList words={gameState.currentWords} foundWords={gameState.foundWords} />
            </div>
            <div className="lg:col-span-2 order-1 lg:order-2 flex justify-center">
              <WordGrid grid={gameState.grid} onWordFound={handleWordFound} wordPositions={gameState.wordPositions} foundWords={gameState.foundWords} />
            </div>
          </div>
        )}

        {/* ── Win Screen ── */}
        {allWordsFound && (
          <div className="rounded-2xl border p-6 sm:p-10 mb-6 text-center relative overflow-hidden"
            style={{ background: 'rgba(4,8,20,0.95)', border: '1px solid rgba(52,211,153,0.35)', animation: 'slideIn 0.5s ease-out', boxShadow: '0 0 60px rgba(52,211,153,0.1), 0 0 120px rgba(52,211,153,0.05)' }}>
            <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 0%, rgba(52,211,153,0.07), transparent 60%)' }} />
            <div className="relative z-10">
              <div className="text-5xl sm:text-7xl mb-4" style={{ filter: 'drop-shadow(0 0 20px rgba(251,191,36,0.5))' }}>🏆</div>
              <h2 className="text-3xl sm:text-5xl font-black mb-2" style={{ background: 'linear-gradient(90deg, #34d399, #67e8f9, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Puzzle Solved!
              </h2>
              <p className="text-slate-500 mb-8 text-sm tracking-wide">You found all {gameState.currentWords.length} words!</p>
              <div className="flex justify-center items-center gap-8 sm:gap-16">
                <div className="text-center">
                  <p className="text-slate-600 text-xs uppercase tracking-widest mb-1">Time</p>
                  <p className="text-2xl sm:text-4xl font-black font-mono" style={{ color: '#67e8f9', textShadow: '0 0 20px rgba(6,182,212,0.5)' }}>{formatTime(gameState.timeElapsed)}</p>
                </div>
                <div style={{ width: 1, height: 48, background: 'rgba(51,65,85,0.6)' }} />
                <div className="text-center">
                  <p className="text-slate-600 text-xs uppercase tracking-widest mb-1">Score</p>
                  <p className="text-2xl sm:text-4xl font-black" style={{ color: '#c084fc', textShadow: '0 0 20px rgba(167,139,250,0.5)' }}>{gameState.score}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── Action Button ── */}
        <div className="text-center mb-10">
          <button
            onClick={initializeGame}
            className="relative inline-flex items-center gap-2 px-8 sm:px-12 py-3 sm:py-4 rounded-xl font-bold text-sm sm:text-base text-white transition-all duration-300"
            style={{ background: 'linear-gradient(135deg, #0891b2, #6366f1)', boxShadow: '0 0 30px rgba(6,182,212,0.25), 0 8px 24px rgba(0,0,0,0.5)' }}
            onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 0 50px rgba(6,182,212,0.45), 0 12px 30px rgba(0,0,0,0.5)'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 0 30px rgba(6,182,212,0.25), 0 8px 24px rgba(0,0,0,0.5)'; e.currentTarget.style.transform = 'translateY(0)'; }}
          >
            <span className="text-lg">{allWordsFound ? '🔄' : '🎲'}</span>
            <span>{allWordsFound ? 'Play Again' : 'New Game'}</span>
          </button>
        </div>

      </div>

      <style>{`
        @keyframes slideIn {
          from { opacity: 0; transform: translateY(-16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
