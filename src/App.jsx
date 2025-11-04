import React, { useEffect, useMemo, useState } from 'react';
import Characters from './Components/Characters';
import GuessGame from './Components/GuessGame';
import heroImg from './img/rick-morty.png';
import logo from './img/rick-morty-logo.png';

export default function App() {
  /* ---------- THEME (dark by default) ---------- */
  // Retrieves the stored theme from localStorage or defaults to "dark"
  const getInitialTheme = () => localStorage.getItem('theme') || 'dark';
  // React state to manage the current theme
  const [theme, setTheme] = useState(getInitialTheme);

  // Every time the theme changes, update the HTML attribute and localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Switches between dark and light themes
  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  /* ---------- VIEWS ---------- */
  // Controls which screen is currently displayed: home, list, or game
  const [view, setView] = useState('home'); // 'home' | 'list' | 'game'

  /* ---------- CHARACTER LIST ---------- */
  const [characters, setCharacters] = useState(null); // List of fetched characters
  const [apiInfo, setApiInfo] = useState(null); // Pagination info from API
  const [loading, setLoading] = useState(false); // Loading state
  const [error, setError] = useState(null); // Error handling

  // Filters and sorting controls
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all'); // all | Alive | Dead | unknown
  const [sort, setSort] = useState('az'); // az | za

  // Fetch characters from the Rick & Morty API
  const fetchCharacters = async (
    url = 'https://rickandmortyapi.com/api/character'
  ) => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch(url);
      const data = await res.json();
      // Store characters and pagination info
      setCharacters(data.results);
      setApiInfo(data.info);
    } catch {
      setError('Could not load characters.');
    } finally {
      setLoading(false);
    }
  };

  // Load the next page of characters using the "next" link from the API
  const loadMore = async () => {
    if (!apiInfo?.next) return;
    setLoading(true);
    const res = await fetch(apiInfo.next);
    const data = await res.json();
    // Append new characters to the existing list
    setCharacters((prev) => [...(prev ?? []), ...data.results]);
    setApiInfo(data.info);
    setLoading(false);
  };

  // Resets all state values and returns to the home view
  const resetHome = () => {
    setView('home');
    setCharacters(null);
    setApiInfo(null);
    setQuery('');
    setStatus('all');
    setSort('az');
    setError(null);
  };

  /* ---------- CLIENT-SIDE FILTERING & SORTING ---------- */
  // useMemo ensures this only recalculates when dependencies change
  const filtered = useMemo(() => {
    let list = characters ?? [];

    // Filter by name
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((c) => c.name.toLowerCase().includes(q));
    }

    // Filter by status (Alive, Dead, Unknown)
    if (status !== 'all') {
      list = list.filter(
        (c) => (c.status || 'unknown').toLowerCase() === status.toLowerCase()
      );
    }

    // Sort alphabetically A–Z or Z–A
    if (sort === 'az')
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'za')
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));

    return list;
  }, [characters, query, status, sort]);

  /* ---------- RENDER ---------- */
  return (
    <div className="App">
      {/* Theme toggle button */}
      <button
        className="theme-toggle"
        aria-label="Toggle theme"
        onClick={toggleTheme}
        title={
          theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
        }
      >
        {theme === 'dark' ? '☀️' : '🌙'}
      </button>

      {/* HOME VIEW */}
      {view === 'home' && (
        <div className="home">
          <img className="logo" src={logo} alt="Rick and Morty logo" />
          <img className="img-home" src={heroImg} alt="Rick and Morty" />

          {/* Main buttons: view character list or play game */}
          <div
            style={{
              display: 'flex',
              gap: 12,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <button
              className="btn btn-primary"
              onClick={() => {
                fetchCharacters();
                setView('list');
              }}
            >
              Fetch characters
            </button>
            <button className="btn btn-outline" onClick={() => setView('game')}>
              Play game
            </button>
          </div>

          {/* Loading and error messages */}
          {loading && <p className="muted">Loading…</p>}
          {error && <p className="error">{error}</p>}
        </div>
      )}

      {/* CHARACTER LIST VIEW */}
      {view === 'list' && (
        <>
          <div className="characters">
            <div className="header-row">
              <h1>Characters</h1>
              <div style={{ display: 'flex', gap: 8 }}>
                {/* Back to home */}
                <button className="btn btn-back" onClick={resetHome}>
                  ← Back home
                </button>
                {/* Switch to the game */}
                <button
                  className="btn btn-outline"
                  onClick={() => setView('game')}
                >
                  Play game
                </button>
              </div>
            </div>

            {/* Search, filter, and sort controls */}
            <div className="controls">
              <input
                className="control"
                placeholder="Search by name…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              <select
                className="control"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="Alive">Alive</option>
                <option value="Dead">Dead</option>
                <option value="unknown">Unknown</option>
              </select>
              <select
                className="control"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              >
                <option value="az">Sort A–Z</option>
                <option value="za">Sort Z–A</option>
              </select>
            </div>
          </div>

          {/* Render character cards (from Characters.jsx) */}
          <Characters characters={filtered} />

          {/* Action buttons: load more and back to top */}
          <div className="actions">
            {apiInfo?.next && (
              <button
                className="btn btn-primary"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load more'}
              </button>
            )}
            <button
              className="btn btn-outline"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              ↑ Back to top
            </button>
          </div>

          {/* Error message if something goes wrong */}
          {error && <p className="error">{error}</p>}
        </>
      )}

      {/* GAME VIEW */}
      {view === 'game' && (
        <div className="characters">
          <div className="header-row">
            <h1>Guess the character</h1>
            <div style={{ display: 'flex', gap: 8 }}>
              {/* Back to home */}
              <button className="btn btn-back" onClick={resetHome}>
                ← Back home
              </button>
              {/* Switch to list view (learn more about characters) */}
              <button
                className="btn btn-outline"
                onClick={() => {
                  if (!characters) fetchCharacters();
                  setView('list');
                }}
              >
                Learn / Explore
              </button>
            </div>
          </div>
          {/* Render the guessing game (from GuessGame.jsx) */}
          <GuessGame />
        </div>
      )}
    </div>
  );
}
