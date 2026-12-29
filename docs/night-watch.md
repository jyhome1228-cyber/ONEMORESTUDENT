# Chapter 02: Night Watch — phase 6
Merged with the school revision c68976b.
Run from the repository root:
```sh
python -m http.server 8080
```
Open http://localhost:8080/rebuild/?chapter=2 for Chapter 02.
Open http://localhost:8080/rebuild/ for the chapter selector.

Five randomly chosen windows per floor (20 total) from the existing 18 physical
window positions. Sliding glass is animated, state is keyed by floor/slot.
Up to three closed windows may reopen after 15–35 seconds of active play, each
at most once. A pending reopening is deferred while the player is nearby.
The first full closure cancels timers. Moving four metres or changing floors then reopens one nearby window once, prioritising the west corridor. Close it and return to the guard office on floor 1
and use E or the mobile action button. The guard office is inside the east entrance, on the south side of floor 1. Existing ghost actors,
fake students, doors, stairs, hiding, torch and stamina are shared; the real
student rescue and outdoor exit are disabled only in Chapter 02.

Checks:
- `node tests/night-watch.cjs`
- `CHROMIUM_PATH=/path/to/chromium python tests/night-watch-browser.py`
  (Python Playwright). The browser QA injects a navigation-only test hook
  in the served HTML, exercises keyboard/touch interaction, and controls
  randomness and the reopening clock; it is not present in production.
  It is an interaction regression test, not an uninterrupted natural run.

A window visitor uses a separate instance of the existing articulated rig.
The hold lasts 1.65 simulation seconds. Retry once the action label changes.
Run CHROMIUM_PATH=/path/to/chromium python tests/watch-route.py for an
accelerated patrol through both wings and the stairs with ordinary pursuit.
The harness uses the full random pool of 72 windows, movement inputs,
automatic aim and 75 ms simulation steps. It renders
sample frames for floor changes and encounters. It does not measure FPS.
The separate browser interaction test isolates key/tap handling.

Watch the reflection after closing a window. Turn toward the room within four
seconds to see the figure. A pursuing actor takes priority. Night Watch only:
rush pace 3.25 m/s with a short acceleration, retreat beyond 9.5 m when
unobserved after 2.5 s, or after 0.48 s of focused torchlight within 7 m.
The guard gets 3.4 s before the light-repelled actor can reacquire them.

Run CHROMIUM_PATH=/path/to/chromium python tests/watch-audit.py to isolate
each window, check its interaction and lever endpoints, sample the visitor
against both glass planes and capture reference frames. This test explicitly
sets positions and opens classroom doors. The route test above walks the map.
Night Watch omits the outer desk column in the east wing to clear the aisle.

Phase 5 uses a shared canvas texture for worn reflective strips. Both marks
follow the sash. Breath clears after five seconds and the print after eleven.
Only the latest visitor window retains marks. Floor changes clear the marks.
East classroom interception is tuned for both control schemes. Inside the
classroom the beam needs 0.40 seconds and successful repulsion gives 4.6
seconds before reacquisition. Approach speed tapers from five metres to
74 percent at two metres. Other areas retain the phase 3 settings.
The audit stages close-ups separately from the randomized patrol test.

Phase 6 moves the two front rows in 306 by 16 cm to widen the aisle.
The route check walks into 306 even if no windows are assigned there.
When a visitor reaches the pane the hand travels down 43 cm, leaving
individual streaks on the sash. Shoulder and elbow articulation use
the existing contact solver. The exterior clamp includes the posed mesh.
The automated patrol uses sampled rendering for visitor, third-floor
rush and return events. It does not measure device frame rate.
