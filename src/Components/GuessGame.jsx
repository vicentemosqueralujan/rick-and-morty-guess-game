import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import celebrateGif from '../img/celebrate.gif';

const API = 'https://rickandmortyapi.com/api';
const MASTER_KEY = 'gameover';
const INITIAL_LIVES = 3;
const CELEBRATION_MS = 10000;

/** normalize string for comparison */
const normalize = (s) => (s || '').toLowerCase().trim();

/** Try to fetch a random character (up to 5 attempts), fallback to id=1 */
async function fetchRandomCharacter() {
  const info = await fetch(`${API}/character`).then((r) => r.json());
  const max = info?.info?.count || 1;
  for (let i = 0; i < 5; i++) {
    const id = Math.floor(1 + Math.random() * max);
    const res = await fetch(`${API}/character/${id}`);
    if (res.ok) return res.json();
  }
  return fetch(`${API}/character/1`).then((r) => r.json());
}

/**
 * GuessGame
 * Simple name-guessing game using the Rick & Morty API.
 * - Progressive hints
 * - Score & lives
 * - Celebration overlay
 * - Master key to preview the answer (no score change)
 */
export default function GuessGame() {
  const [target, setTarget] = useState(null);
  const [guess, setGuess] = useState('');
  const [revealed, setRevealed] = useState(1);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(INITIAL_LIVES);
  const [loading, setLoading] = useState(false);

  const failMessages = [
    'Nope! 😬',
    'Try again! 😵‍💫',
    'Almost… 🫣',
    'Wubba lubba nope! 🌀',
  ];
  const [shake, setShake] = useState(false);
  const [lastFailText, setLastFailText] = useState('');
  const [failCounter, setFailCounter] = useState(0);

  const [preview, setPreview] = useState(false);
  const [roundLocked, setRoundLocked] = useState(false);
  const [celebrating, setCelebrating] = useState(false);

  const [showKeyModal, setShowKeyModal] = useState(false);
  const [keyInput, setKeyInput] = useState('');
  const [keyError, setKeyError] = useState('');

  // refs to manage timers and avoid memory leaks
  const celebrationTimerRef = useRef(null);
  const shakeTimerRef = useRef(null);

  // Derived hints from current target
  const hints = useMemo(() => {
    if (!target) return [];
    return [
      `Species: ${target.species || 'Unknown'}`,
      `Status: ${target.status || 'Unknown'}`,
      `Episodes: ${target.episode?.length ?? 0}`,
      `First letter: ${target.name?.[0] ?? '?'}`,
      `Origin: ${target.origin?.name || 'Unknown'}`,
    ];
  }, [target]);

  // Load a new round (reset UI, fetch character)
  const startRound = useCallback(async () => {
    // prevent starting while locked
    if (roundLocked) return;
    setLoading(true);
    setGuess('');
    setRevealed(1);
    setLastFailText('');
    setPreview(false);
    setRoundLocked(false);
    setCelebrating(false);
    setShowKeyModal(false);

    try {
      const c = await fetchRandomCharacter();
      setTarget(c);
    } catch (e) {
      // minimal fallback: keep previous target or null
      setTarget(null);
    } finally {
      setLoading(false);
    }
  }, [roundLocked]);

  // Celebrate then move to next round
  const celebrateAndNext = useCallback(() => {
    setRoundLocked(true);
    setCelebrating(true);

    // clear any existing timer first
    if (celebrationTimerRef.current) clearTimeout(celebrationTimerRef.current);

    celebrationTimerRef.current = setTimeout(() => {
      setCelebrating(false);
      setRoundLocked(false);
      startRound();
    }, CELEBRATION_MS);
  }, [startRound]);

  // Handle guess submission
  const onGuess = useCallback(() => {
    if (!target || roundLocked) return;
    if (normalize(guess) === normalize(target.name)) {
      setScore((s) => s + 1);
      celebrateAndNext();
      return;
    }

    // wrong guess
    setLives((l) => {
      const newLives = Math.max(0, l - 1);
      // if no lives left, reset after a short delay
      if (newLives === 0) {
        setTimeout(() => {
          setScore(0);
          setLives(INITIAL_LIVES);
          startRound();
        }, 600);
      }
      return newLives;
    });

    setLastFailText(
      failMessages[Math.floor(Math.random() * failMessages.length)]
    );
    setFailCounter((n) => n + 1);

    // small shake animation
    setShake(true);
    if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    shakeTimerRef.current = setTimeout(() => setShake(false), 350);
  }, [target, guess, roundLocked, celebrateAndNext, startRound]);

  // Reveal one more hint
  const revealHint = useCallback(() => {
    setRevealed((r) => Math.min(hints.length, r + 1));
  }, [hints.length]);

  // Master key modal handlers
  const openMasterKey = useCallback(() => {
    if (roundLocked) return;
    setKeyInput('');
    setKeyError('');
    setShowKeyModal(true);
  }, [roundLocked]);

  const closeMasterKey = useCallback(() => {
    setShowKeyModal(false);
    setKeyInput('');
    setKeyError('');
  }, []);

  const submitMasterKey = useCallback(
    (e) => {
      e.preventDefault();
      if (keyInput.trim().toLowerCase() === MASTER_KEY) {
        setPreview(true);
        setShowKeyModal(false);
      } else {
        setKeyError('Wrong key. Try again.');
      }
    },
    [keyInput]
  );

  // Clean timers on unmount
  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current)
        clearTimeout(celebrationTimerRef.current);
      if (shakeTimerRef.current) clearTimeout(shakeTimerRef.current);
    };
  }, []);

  // Start the first round on mount
  useEffect(() => {
    startRound();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isCorrect = normalize(guess) === normalize(target?.name);

  return (
    <div className="game">
      {/* TOP STATS */}
      <div className="game-top">
        <div className="stat">
          Score: <strong>{score}</strong>
        </div>
        <div className="stat">
          Lives: <strong>{lives}</strong>
        </div>

        <button
          className="btn btn-outline"
          onClick={startRound}
          disabled={loading || roundLocked}
        >
          {loading ? 'Loading...' : 'New random'}
        </button>

        <button
          className="btn btn-outline"
          onClick={openMasterKey}
          disabled={roundLocked}
          title="Reveal with master key"
        >
          Master key
        </button>

        {preview && <span className="badge preview-pill">Preview</span>}
      </div>

      {/* PORTRAIT */}
      <div className="game-portrait">
        {target && (
          <img
            className={isCorrect ? 'portrait correct' : 'portrait blurred'}
            src={target.image}
            alt="Mystery character"
          />
        )}
      </div>

      {/* HINTS */}
      <div className="game-hints">
        <h3>Hints</h3>
        <ul>
          {hints.slice(0, revealed).map((h, i) => (
            <li key={i}>{h}</li>
          ))}
        </ul>

        {revealed < hints.length && (
          <button
            className="btn btn-outline"
            onClick={revealHint}
            disabled={roundLocked}
          >
            Reveal hint
          </button>
        )}
      </div>

      {/* INPUT */}
      <div className={`game-input ${shake ? 'shake' : ''}`}>
        <input
          className="control"
          placeholder="Type the character name…"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && onGuess()}
          disabled={roundLocked}
        />
        <button
          className="btn btn-primary"
          onClick={onGuess}
          disabled={roundLocked}
        >
          Guess
        </button>
        <button
          className="btn btn-back"
          onClick={startRound}
          disabled={roundLocked}
        >
          Next
        </button>
      </div>

      {/* FAIL FEEDBACK */}
      <div className="guess-feedback">
        {lastFailText && (
          <div className="fail-pop" key={failCounter}>
            {lastFailText}
          </div>
        )}
      </div>

      {/* MASTER KEY PREVIEW */}
      {preview && target && (
        <p className="muted" style={{ marginTop: 8, fontSize: 16 }}>
          🧠 Master key hint: the name is <strong>{target.name}</strong>. Type
          it to see scoring.
        </p>
      )}

      {/* CELEBRATION OVERLAY */}
      {celebrating && (
        <div className="celebrate-overlay" role="status" aria-live="polite">
          {celebrateGif ? (
            <img
              src={celebrateGif}
              alt="celebration"
              className="celebrate-gif"
            />
          ) : (
            <div className="celebrate-fallback">Gif not available</div>
          )}

          <div className="celebrate-message">
            <h2>Congratulations!</h2>
            <p>
              You guessed correctly and earned <strong>1</strong> point!
            </p>

            <button
              className="btn btn-primary"
              onClick={() => {
                if (celebrationTimerRef.current)
                  clearTimeout(celebrationTimerRef.current);
                setCelebrating(false);
                setRoundLocked(false);
                startRound();
              }}
            >
              Play again
            </button>
          </div>
        </div>
      )}

      {/* MASTER KEY MODAL */}
      {showKeyModal && (
        <div
          className="mk-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="mk-title"
          onClick={(e) =>
            e.target.classList.contains('mk-overlay') && closeMasterKey()
          }
          onKeyDown={(e) => e.key === 'Escape' && closeMasterKey()}
        >
          <div className="mk-dialog">
            <h3 id="mk-title">Enter master key</h3>
            <p className="mk-hint">
              Use it to reveal the name (no score change).
            </p>

            <form onSubmit={submitMasterKey}>
              <input
                className="control mk-input"
                autoFocus
                type="password"
                placeholder="Type master key…"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  setKeyError('');
                }}
              />
              {keyError && <div className="mk-error">{keyError}</div>}

              <div className="mk-actions">
                <button
                  type="button"
                  className="btn btn-back"
                  onClick={closeMasterKey}
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Unlock
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
