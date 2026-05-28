# Poll Dashboard · React + Chart.js Integration 📊

Dynamic poll dashboard that integrates the **vanilla Chart.js** library into a React component using `useEffect` as an escape hatch. Demonstrates imperative library instantiation, state synchronization via mutation + `.update()`, and proper cleanup with `.destroy()` to prevent memory leaks.

## 🚀 Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

## 📂 Project Structure

```
poll-dashboard-app/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── PollDashboard.jsx        # State + vote buttons + leaderboard
    ├── PollDashboard.css
    ├── PollChart.jsx            # ⭐ React + Chart.js bridge (the key component)
    └── PollChart.css
```

## ✅ Requirements Met

| Requirement | Implementation |
|-------------|----------------|
| **Imperative Instantiation** | Inside `useEffect`, check `chartInstanceRef.current === null` → instantiate `new Chart(canvasRef.current, { type: 'bar', ... })` and save to ref |
| **State Synchronization** | When `votes` changes, the second `useEffect` mutates `chartInstanceRef.current.data.datasets[0].data` and calls `.update()` — no new instance |
| **Cleanup Execution** | First `useEffect` (empty deps) returns a cleanup that calls `chartInstanceRef.current.destroy()` on unmount |
| **Code Comment Verification** | Above the cleanup return block, a multi-paragraph comment explains why running `new Chart()` on every state render without `.destroy()` causes "Canvas is already in use" errors and memory leaks |

## 🧪 Test Cases

### ✅ Normal Cases
1. **Vote for React multiple times** — bar grows smoothly each click; leaderboard updates; "Leader: React" badge appears
2. **Vote for multiple frameworks** — all bars animate together; total counter updates; percentages stay accurate (always sum to ~100%)
3. **Reset votes** — all bars animate down to zero; leader badge disappears; total goes to 0

### 🔍 Edge Cases
1. **Hide chart (unmount)** — clicking "Hide chart" unmounts the `PollChart` component; cleanup runs and `.destroy()` releases the canvas. Open DevTools console to see no errors.
2. **Show chart again (remount)** — clicking "Show chart" re-mounts the component; a fresh Chart.js instance is created on the canvas; no "Canvas is already in use" error
3. **Vote with chart hidden, then show** — votes still update React state; when you show the chart again, it instantiates with the latest state
4. **Rapid clicking** — clicking a vote button 20 times rapidly works smoothly; Chart.js animates only the final state without lag
5. **Strict Mode double-effect (development only)** — React StrictMode runs effects twice in development; the cleanup function ensures no "Canvas is already in use" error
6. **All votes equal** — leader badge shows whichever was incremented first; bars render at equal height

## 🎓 Concepts Demonstrated

### React patterns
- **`useEffect` as an escape hatch** for non-React libraries
- **`useRef` for non-React objects** — the Chart.js instance lives in a ref, not state, because we don't want re-renders when it changes
- **Two separate effects**: one for mount/unmount lifecycle (empty deps), another for data sync (deps = [labels, votes, colors])
- **Conditional mounting** — using `chartVisible` state to mount/unmount the chart and trigger the cleanup function

### Chart.js patterns
- **Imperative instantiation** via `new Chart(canvas, config)`
- **Mutation + `.update()`** for efficient re-rendering without re-instantiation
- **`.destroy()`** to release canvas, detach event listeners, and free the rendering context

## 💡 Why the Cleanup Matters

If we attempted to run `new Chart(canvasRef.current)` on every single state render without destroying the previous instance, Chart.js would throw `"Canvas is already in use. Chart with ID 'X' must be destroyed before the canvas with ID 'Y' can be reused."`

This happens because each Chart instance:
- **Permanently claims the canvas's 2D rendering context**
- **Attaches event listeners** for hover, click, and resize
- **Caches drawing state and animations**

Without `.destroy()`, every re-render would leak listeners and try to claim a context already owned by the previous Chart. The cleanup function in `useEffect` releases all of these correctly.
