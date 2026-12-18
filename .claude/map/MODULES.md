# HappyEaster — modules

## game — `assets/scripts/game`
Role: luật chơi thuần TS.
Key files: `GameLogic.ts` (state machine trứng, khí cầu, timer), `Geom.ts` (SAT, AABB, xoay)
Public API: `GameLogic` (`setBounds`, `pointerDown/Move/Up`, `setEggPose`, `notifyEggContact`, `step`, `clearEvents`), `nextChickDir`
Depends on: data | Used by: GameScreen, tests
Gotchas: không tích phân quỹ đạo, Box2D làm việc đó. Trứng bắn khi đang ẩn chỉ hiện lại khi cách tay ≤ 82 px.

## data — `assets/scripts/data`
Role: hằng số, `LEVEL`, `SPRITES`, polygon đã nhân scale.
Depends on: không | Used by: tất cả

## screens — `assets/scripts/screens`
Role: view. `GameScreen.ts` (input queue, body, sync node, pool 4 gà, popup), `MenuScreen.ts` (nút, nhấp nhô, `refreshBest()`), `PausePopup`, `ListPopup`>`RankPopup`/`HistoryPopup` (API platform), `GuidePopup`
Public API: `GameScreen.setup(app)`, `MenuScreen.setup(app)`, `configurePhysics()`, `<Popup>.open()/close()`
Depends on: core, game, data | Used by: GameApp
Gotchas: `setup` chạy trước `onLoad`. `TOUCH_CANCEL` cố ý tính là nhả tay (spec §0 mục 9).

## core — `assets/scripts/core`
Role: dịch vụ và component dùng chung.
Key files: `GameApp.ts`, `Res.ts` (`frame('egg/egg_00')`), `Save.ts`, `Sfx.ts`, `UiButton.ts` (delay, lock), `ViewFit.ts` (Anchor/Cover/Strip/Fill theo vùng nhìn thấy), `FrameAnim.ts`, `BurstFx.ts` (pool hạt)
Depends on: data, screens (GameApp) | Used by: screens
Gotchas: GameApp ghi đè resolution policy lúc chạy, không dùng SHOW_ALL của project settings.

## tests + tools
`tests/run.mjs` chạy `*.test.ts` bằng Node 24. `tools/extract_assets.py <source> <project> <contact.png>` tách atlas C3; `tools/sprite_defs.json` là số liệu gốc.
