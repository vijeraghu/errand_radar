# Errand Radar — handoff (read this first)

Written 2026-11-29 when the project moved from the Mac to the Acer Nitro. If you're the Claude session on the Acer, this file is your context.

## Who and what
- The owner is a beginner at mobile development. Explain each step simply, give exact commands to copy, and stop after each milestone so they can test on their Android phone over USB.
- **Errand Radar** is an Android app (Expo SDK 58, expo-router, TypeScript). It sends one nudge per walk when something you regularly buy is probably due and a shop on your route likely has it.
- The original spec, with all 6 milestones and the exact design, is in `.slash-cli/plans/20261126-milestone-1-screens-plan-m1-screens.html`. The section "Amendments from engineering review" overrides the task text.

## Where we are: milestone 1 (all screens, sample data)
- Built and green: 209 tests (`npm test`), `npx tsc --noEmit`, `npx expo lint`, and the Android bundle (`npx expo export --platform android`).
- **Not yet tested on the phone.** That's the next step (see "Run on the phone" below).
- The milestone 1 branch is pushed but **not merged to master**. Merge only after the owner confirms it works on the phone.

## Reel demo data (owner is shooting an Instagram reel on Sunday 2026-11-29)
Everything is in `src/data/mock.ts`:
- **Items:**
  - Diet Coke: running low. It's the nudge.
  - Snacks (popcorn, Lay's): due soon, shown with the 3D popcorn image.
  - Shampoo: "On your list · From my notes", as if added by voice to their notes.
  - Eggs, Toned milk, Brown bread: the other items.
- **Shop:** Village Hyper Market, "2 min ahead · +1 min walking".
- **Walk:** Gym → Home, 10 of 12 min left. The "Walking · <time>" label shows the phone's real clock, set when the app starts.
- **Places:**
  - Home shows just "Home". The street address is hidden on purpose for the reel, and a test enforces it.
  - Office is a made-up "27th Main, HSR Layout".
  - Gym is a made-up "FitHub Gym, Koramangala 5th Block".
- No real home address is stored anywhere: sample Home is "Koramangala, Bengaluru" (shown only in the first-run "Pin Home" step). Keep it that way — the repo must never hold the owner's real address, keys or work details.
- **Reel flow:** My list → Today nudge → (their shop footage) → "I'll pick it up" → Picked it up → Small wins. To redo a take, tap Not today, then Replay demo walk.

## Decisions already made (don't re-ask)
- Test with Expo Go until milestone 3, then switch to a dev build.
- Light mode only. The frosted shop row is translucent white, not a blur. Custom JS tab bar from `expo-router/js-tabs`. First-run gate uses `Stack.Protected`.
- State lives in `src/state/store.ts`: a pure reducer, `selectNudge`, and `createStore`, usable outside React for milestones 3 and 5. Items store purchase dates (`purchases: 'YYYY-MM-DD'[]`); the status is computed against `today` (`DEMO_TODAY = 2026-11-26`, which is never shown on screen).
- Work on a `milestone-N-*` branch, commit when it verifies, merge to master after the phone test.

## Still open: found by the review, not yet fixed (all P2, none block the reel)
1. `npx expo install --check` and `expo-doctor` flag 7 packages a patch or minor version behind SDK 58. Run `npx expo install --fix`.
2. The Today empty state says "Nothing you buy is running low" even after Not today or Never suggest. The copy should depend on why it's empty.
3. Small wins: the "Most picked up" card has no side padding, and the third stat card is wider than the other two.
4. The route strip "You" label sits close to the shop label. The Gym walk spreads them apart (17% vs 33%); check on the phone.
5. The 3D images are 256px, so they look slightly soft at the 148px hero size.

## Run on the phone (Windows / PowerShell)
```
git clone https://github.com/vijeraghu/errand_radar.git
cd errand_radar
git checkout milestone-1-screens
npm install
winget install Google.PlatformTools     # gives you adb (restart the terminal after)
adb devices                             # phone must show "device" (USB debugging on, tap Allow)
adb reverse tcp:8081 tcp:8081
npx expo start --localhost              # then press  a  to open it in Expo Go
```
The phone needs **Expo Go** (Play Store) set to **SDK 58**. If pressing `a` does nothing, open Expo Go and enter `exp://127.0.0.1:8081`.

## Next milestones
2. Save the list on the phone, with the refill model.
3. Home/Office pins plus background geofences (expo-location and expo-task-manager), in a dev build. This needs Android Studio and JDK 17 on the Acer, or EAS cloud builds.
4. Google Places (New) plus the Routes API. The key goes in `.env`, which is already in `.gitignore`.
5. expo-notifications nudge with "I'll pick it up" and "Not today" actions.
6. Order import: manual entry and pasted emails first, Gmail later.
