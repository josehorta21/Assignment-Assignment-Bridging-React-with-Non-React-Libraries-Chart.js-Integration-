import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import './PollChart.css';

/**
 * PollChart — integrates the vanilla Chart.js library into React.
 *
 * This component demonstrates the "escape hatch" pattern for using non-React
 * libraries (like Chart.js, D3, Leaflet, Google Maps) that expect direct,
 * imperative DOM access. Chart.js does not understand React's virtual DOM —
 * it expects to render directly into a <canvas> element and manage its
 * own lifecycle.
 *
 * Two useEffect hooks bridge the two worlds:
 *
 *   Effect #1 (mount/unmount only — empty deps):
 *     - Instantiates Chart.js ONCE on first render.
 *     - Returns a cleanup that calls .destroy() ONLY on unmount.
 *
 *   Effect #2 (sync — re-runs when data changes):
 *     - Detects an existing chart instance and mutates its data,
 *       then calls .update() to redraw imperatively.
 *     - Does NOT create new charts.
 *
 * @param {{ labels: string[], votes: number[], colors: string[] }} props
 */
export default function PollChart({ labels, votes, colors }) {
  // Ref to the <canvas> DOM element
  const canvasRef = useRef(null);

  // Ref to hold the Chart.js instance across renders.
  // Using a ref instead of state because the chart instance is a non-React
  // object — we don't want React to track changes to it.
  const chartInstanceRef = useRef(null);

  // ── EFFECT #1: Mount + unmount only ─────────────────────────────────
  // STEP 1 — Imperative Instantiation. Check if chartInstanceRef.current is
  // empty. If it is, instantiate a new Chart bound to the canvas. We save
  // the instance to the ref so subsequent renders can find it.
  // STEP 3 — The Cleanup Execution. Returns a function that runs ONLY at
  // unmount (because deps are empty []). This is where we call .destroy().
  //
  // WHY THIS CLEANUP MATTERS: If we attempted to run `new Chart(canvasRef.current)`
  // on every single state render without destroying the previous instance,
  // Chart.js would throw "Canvas is already in use" because each Chart
  // instance permanently claims its canvas's 2D rendering context and
  // attaches event listeners (for hover, click, resize). Without .destroy(),
  // every re-render would leak listeners and try to claim a context already
  // owned by the previous Chart, causing canvas rendering errors and
  // a steady memory leak that compounds over time.
  useEffect(() => {
    if (chartInstanceRef.current === null) {
      const ctx = canvasRef.current;
      chartInstanceRef.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: labels,
          datasets: [
            {
              label: 'Votes',
              data: votes,
              backgroundColor: colors,
              borderColor: colors.map((c) => c.replace('0.7', '1')),
              borderWidth: 2,
              borderRadius: 8,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 500, easing: 'easeInOutQuart' },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#1a1a2e',
              padding: 12,
              titleFont: { size: 14, weight: 'bold' },
              bodyFont: { size: 13 },
            },
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                stepSize: 1,
                font: { size: 12, weight: 600 },
                color: '#7f8c8d',
              },
              grid: { color: '#f0f0f0' },
            },
            x: {
              ticks: {
                font: { size: 13, weight: 700 },
                color: '#2c3e50',
              },
              grid: { display: false },
            },
          },
        },
      });
    }

    // Cleanup runs only at unmount because the dependency array is empty.
    return () => {
      if (chartInstanceRef.current !== null) {
        chartInstanceRef.current.destroy();
        chartInstanceRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── EFFECT #2: State Synchronization ────────────────────────────────
  // STEP 2 — When votes/labels/colors change, mutate the existing chart's
  // data array directly (no new instance) and call the imperative
  // .update() method. This is the bridge from React state to Chart.js state.
  useEffect(() => {
    if (chartInstanceRef.current !== null) {
      chartInstanceRef.current.data.labels = labels;
      chartInstanceRef.current.data.datasets[0].data = votes;
      chartInstanceRef.current.data.datasets[0].backgroundColor = colors;
      chartInstanceRef.current.update();
    }
  }, [labels, votes, colors]);

  return (
    <div className="chart-wrapper">
      <canvas ref={canvasRef}></canvas>
    </div>
  );
}
