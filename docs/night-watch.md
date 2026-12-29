# Chapter 02 · 야간경비

Open /rebuild/?chapter=2 or select 야간경비 from the title screen.
Six windows are chosen from the 72 physical positions, with 1, 2, 2 and 1 on
floors 1 through 4. Each only needs closing once. Use E or the touch action
in the guard office after closing the last window.

Chapter 02 skips student spawns, student prompts and the window apparition
events. Normal school pursuit and hiding still use the shared school engine.
The CCTV texture contains four in-engine stills. The guard office uses
instanced geometry for repeated props and dedicated lighting.

Run node tests/night-watch.cjs to check the mission state. For the browser
checks set CHROMIUM_PATH and run each Python script from the repository root.
The audit isolates every window with explicit test positions and opened doors.
The route test walks with synthetic movement, aim and action input, pursuit on,
75 ms steps and sampled rendering. The interaction smoke test uses staged
positions and suppresses pursuit to isolate key and tap handling.
