# CORE API (assets/scripts)
Toạ độ design: gốc trái-trên, y xuống, độ dương = chiều kim đồng hồ. `GameLogic.ts` không import `cc`.

## GameLogic (game/GameLogic.ts)
- `new GameLogic(best)`; `setBounds(l,t,r,b)` = V (mặc định 0,0,1260,600). Restart = tạo instance mới.
- Input: `pointerDown(x,y): boolean` (true nếu bắt được trứng ready), `pointerMove(x,y)`, `pointerUp()`.
- Vật lý: `setEggPose(x,y,angleDeg)` (chỉ nhận khi phase `flying`), `notifyEggContact('ground'|'balloon', serial?)`.
- `step(dt)`: kẹp dt ≤ 1/30; thứ tự §5.2. `clearEvents()`.
- Hàm thuần: `nextChickDir(x, dir)` (dir -1 trái, +1 phải).
## State đọc
- `egg {phase 'none'|'ready'|'dragging'|'flying', x,y,angle,visible,serial}`, `heldEgg {visible,x,y}`, `handAngle`.
- `dots[27] {x,y,visible}` (dùng lại), `dotsVisible`.
- `balloon {x,y,angle,magnitude}` (vị trí parachut), `basket {x,y,angle}`, `goal {x,y}` (balloonBunny đặt tại goal, góc 0).
- `score, best, over, popupOpen, isNewBest`, `cfg` = `LEVEL` (eggFrame, goalPoly...).
## Event
Đọc `events[0..eventCount)` sau mỗi step rồi `clearEvents()`; object được tái sử dụng, không giữ tham chiếu.
- `launch` x,y,vx,vy,angularVelocityDeg,serial (px/s, y xuống) | `eggRemoved` x,y,serial | `eggSpawned` x,y,serial
- `sfx` name (launch, coll, crack, star, lose) | `burst` kind 'star'|'flower', x,y | `chickSpawn` x,y
- `gameOver` | `popupOpen` score,best,isNewBest
## Vòng mỗi frame (view)
1. Input: `pointerDown/Move/Up` từ touch (một ngón).
2. Nếu `egg.phase==='flying'`: đọc body Box2D → `setEggPose`; contact callback → `notifyEggContact(kind, serial)` (serial lấy từ event `launch`).
3. `step(dt)`.
4. Duyệt events: `launch` → tạo body trứng tại x,y, linearVelocity (vx,vy), angularVelocity; `eggRemoved` → huỷ body; `eggSpawned` → trứng ready; `sfx` → `Sfx.play`; `burst`/`chickSpawn` → fx/gà; `popupOpen` → `Save.setBest(best)` nếu isNewBest.
5. `clearEvents()`; đồng bộ node từ state (egg, held egg, hand, dots, balloon/basket/goal, live frame).
6. Gà (view): mỗi step `dir = nextChickDir(x, dir)`, velocity (dir*100, 0), huỷ khi ra hẳn ngoài V.
Đơn vị Box2D: view đổi px↔m, y lật, góc đổi dấu. Body trứng khởi tạo theo event `launch`, không theo state.
## Core KHÔNG làm
Tích phân quỹ đạo/va chạm Box2D, body parachut/basket/ground/gà, spawn/huỷ gà, particle, RNG, lưu Save, âm thanh, timer UI (nút, nháy best, restart/menu), hoạt ảnh sprite, đọc touch/scale V.
## Dịch vụ (core/)
- `Save.load()`, `Save.best`, `Save.userName`, `Save.setBest(n)`; key `happyeaster.save` (offline) hoặc `happyeaster.save_<userName>`, lỗi → best 0.
- `NetworkManager.instance.httpPost(path, body)` (null khi lỗi); login/getHighestScore ở `GameApp.login`, saveScore ở `GameScreen.openPopup`. Spec §9.
- `Sfx.attach(node)`, `await Sfx.preload()`, `Sfx.play(name)`.
- `await Res.preload()` (toàn bộ resources/textures), `Res.frame('egg/egg_00' | 'basket')`; thiếu → console.error + null.
- `data/GameConfig.ts`: hằng số, `SPRITES`, `LEVEL`, `SCORE_PER_GOAL`, `EGG_POLYS[skin]`, `PARACHUT_POLY`, `BASKET_POLY`, `CHICK_POLY` (flat [x,y,...], px design đã nhân scale, gốc tại origin sprite).

## View (core/GameApp, screens/, core/*)
- Scene `Main`: Canvas > Camera, GameApp (prefab `menuPrefab`, `gamePrefab`). `GameApp.onEnable` chọn `ResolutionPolicy` FIXED_HEIGHT/FIXED_WIDTH theo tỉ lệ màn hình (không viền đen); V đọc bằng `readView()` (ViewFit.ts).
- Màn là con của Canvas, root đặt ở (-630, 300) = gốc design (trái-trên); node con đặt (x, -y). `GameApp.showMenu()/startGame()` huỷ màn cũ (`active=false` + `destroy`) rồi dựng màn mới từ prefab. `GameApp.mode` giữ trong phiên.
- Prefab `MenuScreen`: Bg, Parachut, BalloonBunny, Basket, Best, BtnPlay, GrassFill, Grass.
- Prefab `GameScreen`: Touch, Ground, Bg, Parachut, Bunny, Hand, BalloonBunny, Live, Egg, Basket, Chicks, GrassFill, Grass, HeldEgg, FxFlower, FxStar, Dots(27), BtnBack, BtnRestartTop, PausePopup, Popup(Panel, BtnMenu, BtnRestart, Score, Best). Prefab `Chick`: root (RigidBody2D + collider) > Sprite (FrameAnim).
- Component: `GameScreen` (vòng frame duy nhất, input qua queue, vật lý), `MenuScreen`, `FrameAnim` (folder,count,fps), `BurstFx` (pool hạt, `emit/tick`), `UiButton` (`onClick`, delay, lock), `ViewFit` (Anchor/Cover/Strip/Fill theo V).
- Vật lý: gravity (0,-500) px/s², maxSubSteps 3, step 1/60; `linearVelocity` m/s = px/s ÷ 32 (y lật); `angularVelocity` rad/s, dương = ngược chiều kim đồng hồ. Nhóm: static 2 (tag ground 1, balloon 2), egg 4, chick 8; ma trận chỉ static↔egg, static↔chick.
- Egg chỉ có body hoạt động khi `RigidBody2D.enabled` (bật lúc `launch`, tắt lúc `eggRemoved`); gà là pool 4 node trong `Chicks`.
- QA truy cập logic đang chạy (không thêm global): trong trang preview, `cc.director.getScene().getChildByName('Canvas').children.find(n => n.name === 'GameScreen').getComponent('GameScreen').logic` (GameLogic: egg, score, livesFrame, goal, events...). Các field khác của view: `.eggNode`, `.eggBody`, `.chickOn`, `.popupNode`. Menu: component `'MenuScreen'` tương tự; `GameApp` ở `Canvas/GameApp`.
- Preview: `http://localhost:7456/settings.js?scene=<uuid Main>` (route trong Playwright) nếu editor chưa mở Main.scene; mở Main.scene trong editor thì preview "Current scene" chạy trực tiếp.
- Bake: `.claude/tools/bake/specs/{Chick,GameScreen,MenuScreen}.js` (bake Chick trước, GameScreen cần uuid Chick). Sau wire không rebake; chỉnh nhỏ qua `edit_prefab_json`.
