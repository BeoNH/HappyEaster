# HappyEaster — map
Arcade kéo-thả bắn trứng vào giỏ khinh khí cầu (một level, +10/trứng, trượt là thua). Port từ bản Construct 3 sang Cocos, chạy offline hoàn toàn.
Stack: Cocos Creator 3.8.7, TypeScript, Box2D | Design 1260×600 ngang | Scene khởi động: `assets/scenes/Main.scene`
Run: Play trong editor hoặc `http://localhost:7456` | Type-check: `sh .claude/tools/tsc.sh` (cần editor mở) | Test: `node tests/run.mjs`

## Where things are
| Area | Path | Notes |
|---|---|---|
| Spec (nguồn sự thật) | `docs/GAME_SPEC.md` | số liệu, thứ tự step, quyết định tự chọn §0 |
| QA | `docs/QA_REPORT.md` | kết quả + mục chưa test |
| API chi tiết | `.claude/CORE_API.md` | state/event của GameLogic, cây node, cách QA đọc runtime |
| Luật chơi (TS thuần) | `assets/scripts/game/` | `GameLogic.ts`, `Geom.ts` |
| Hằng số, polygon, anchor | `assets/scripts/data/GameConfig.ts` | |
| Màn hình | `assets/scripts/screens/` | `GameScreen.ts` (vật lý + input), `MenuScreen.ts` |
| Dịch vụ, UI dùng chung | `assets/scripts/core/` | GameApp, Res, Save, Sfx, UiButton, ViewFit, FrameAnim, BurstFx |
| Prefab | `assets/prefabs/` | MenuScreen, GameScreen, Chick |
| Asset | `assets/resources/textures`, `audio` | tách bằng `tools/extract_assets.py` |

## Entry points
- `assets/scripts/core/GameApp.ts` — preload, chuyển màn, chọn ResolutionPolicy
- `assets/scripts/screens/GameScreen.ts` `update()` — vòng frame duy nhất của ván

## Key flows (details: ARCHITECTURE.md#flows)
- Boot: GameApp.onLoad → Res+Sfx preload → showMenu → Play → startGame
- Frame: input queue → setEggPose → GameLogic.step → events → syncView → gà, fx
- Thua: trượt → missTimer 0.5 s → gameOver → 1.5 s → popupOpen → Save.setBest

## Conventions
- Logic: gốc trái-trên, y xuống, góc dương = chiều kim đồng hồ. View đổi `y → -y`, `angle → -angle`; root màn ở (-630, 300).
- `GameLogic` không import `cc`, không random, không giờ hệ thống. Không comment trong code.
- Contact callback chỉ gọi `notifyEggContact`, không tạo/huỷ node hay body.
- Đơn vị Box2D: gravity px/s², linearVelocity m/s (px ÷ 32), angularVelocity rad/s.
- `events` của GameLogic tái sử dụng object: đọc xong phải `clearEvents()`.

## Don't touch / generated
- `.meta`, `library/`, `temp/`. Scene/prefab chỉ sửa qua editor/MCP; không rebake prefab (đổi uuid, mất ref).
- Texture phải giữ `trimType: none`, đổi sang auto là sprite bị méo.

## Where to find X
- Đổi độ khó, số liệu → `GameConfig.ts` (`LEVEL`, hằng số) + spec §3/§5
- Thêm popup → con của `Popup` trong prefab GameScreen, mẫu `GameScreen.openPopup` + `UiButton`
- Thêm âm thanh → file vào `resources/audio`, gọi `Sfx.play('<tên file>')`
- Platform Batta → `core/NetworkManager.ts`, spec §9; popup Rank/History/Guide/Pause trong `screens/`
