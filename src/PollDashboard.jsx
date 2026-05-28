import { useState } from 'react';
import PollChart from './PollChart';
import './PollDashboard.css';

// Poll options — each framework has a label and a brand color
const POLL_OPTIONS = [
  { id: 'react', label: 'React', color: 'rgba(97, 218, 251, 0.7)', emoji: '⚛️' },
  { id: 'vue', label: 'Vue', color: 'rgba(66, 184, 131, 0.7)', emoji: '💚' },
  { id: 'angular', label: 'Angular', color: 'rgba(221, 0, 49, 0.7)', emoji: '🅰️' },
  { id: 'svelte', label: 'Svelte', color: 'rgba(255, 62, 0, 0.7)', emoji: '🔥' },
  { id: 'solid', label: 'Solid', color: 'rgba(46, 144, 215, 0.7)', emoji: '💎' },
];

export default function PollDashboard() {
  // React state — Chart.js will be commanded to follow this state
  const [votes, setVotes] = useState({
    react: 0,
    vue: 0,
    angular: 0,
    svelte: 0,
    solid: 0,
  });

  // Toggle to mount/unmount the chart — used to demonstrate cleanup
  const [chartVisible, setChartVisible] = useState(true);

  const totalVotes = Object.values(votes).reduce((sum, v) => sum + v, 0);

  // Handler — increment the count for a given option
  const castVote = (optionId) => {
    setVotes((prev) => ({
      ...prev,
      [optionId]: prev[optionId] + 1,
    }));
  };

  // Reset all votes to zero
  const resetVotes = () => {
    setVotes({
      react: 0,
      vue: 0,
      angular: 0,
      svelte: 0,
      solid: 0,
    });
  };

  // Calculate percentages for the leaderboard
  const getPercentage = (count) =>
    totalVotes === 0 ? 0 : Math.round((count / totalVotes) * 100);

  // Find the leader (option with the most votes)
  const leader = totalVotes > 0
    ? POLL_OPTIONS.reduce((max, opt) =>
        votes[opt.id] > votes[max.id] ? opt : max
      )
    : null;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1 className="dashboard-title">📊 Dynamic Poll Dashboard</h1>
        <p className="dashboard-subtitle">
          What's your favorite JavaScript framework? Click to vote — Chart.js
          updates in real time via <code>useEffect</code>.
        </p>
      </header>

      <div className="dashboard-grid">
        {/* ── Left column — Vote buttons + leaderboard ───────────────── */}
        <section className="vote-section">
          <h2 className="section-title">Cast your vote</h2>

          <div className="vote-buttons">
            {POLL_OPTIONS.map((option) => (
              <button
                key={option.id}
                className="vote-button"
                onClick={() => castVote(option.id)}
                style={{ '--vote-color': option.color.replace('0.7', '1') }}
              >
                <span className="vote-emoji">{option.emoji}</span>
                <span className="vote-label">{option.label}</span>
                <span className="vote-count">+1</span>
              </button>
            ))}
          </div>

          <div className="control-row">
            <button className="reset-button" onClick={resetVotes}>
              ↻ Reset all votes
            </button>
            <button
              className="toggle-button"
              onClick={() => setChartVisible((v) => !v)}
            >
              {chartVisible ? '🚫 Hide chart' : '👁️ Show chart'}
            </button>
          </div>

          {/* Leaderboard */}
          <div className="leaderboard">
            <h3 className="leaderboard-title">
              Leaderboard
              <span className="total-pill">{totalVotes} total votes</span>
            </h3>
            <div className="leaderboard-list">
              {POLL_OPTIONS.map((option) => (
                <div key={option.id} className="leaderboard-row">
                  <span className="lb-emoji">{option.emoji}</span>
                  <span className="lb-label">{option.label}</span>
                  <div className="lb-bar-container">
                    <div
                      className="lb-bar"
                      style={{
                        width: `${getPercentage(votes[option.id])}%`,
                        background: option.color.replace('0.7', '1'),
                      }}
                    ></div>
                  </div>
                  <span className="lb-count">{votes[option.id]}</span>
                  <span className="lb-percent">
                    {getPercentage(votes[option.id])}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Right column — The Chart.js bar chart ──────────────────── */}
        <section className="chart-section">
          <div className="chart-header">
            <h2 className="section-title">Live results</h2>
            {leader && (
              <span className="leader-badge">
                🏆 Leader: {leader.label}
              </span>
            )}
          </div>

          {/* The chart unmounts when chartVisible is false — this triggers
              the cleanup function in useEffect, which calls .destroy() */}
          {chartVisible ? (
            <PollChart
              labels={POLL_OPTIONS.map((o) => o.label)}
              votes={POLL_OPTIONS.map((o) => votes[o.id])}
              colors={POLL_OPTIONS.map((o) => o.color)}
            />
          ) : (
            <div className="chart-hidden">
              <p>The chart is unmounted.</p>
              <p className="chart-hidden-note">
                Check the browser console — Chart.js called <code>.destroy()</code>{' '}
                to release the canvas and clean up listeners.
              </p>
            </div>
          )}
        </section>
      </div>

      <footer className="dashboard-footer">
        <p>
          Built with React + Chart.js · Demonstrates the <code>useEffect</code>{' '}
          "escape hatch" for non-React libraries
        </p>
      </footer>
    </div>
  );
}
