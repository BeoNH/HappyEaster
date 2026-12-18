# HappyEaster — Cocos Creator 3.x / TypeScript

**Nguồn sự thật: [docs/GAME_SPEC.md](docs/GAME_SPEC.md).** Không ads, analytics, API, URL ngoài (trừ khi spec ghi rõ).
Design 1260×600. Pipeline: skill `cocos-game-build`.

## Cấu trúc
- `assets/scenes/Main.scene` — Canvas + Camera UI_2D + `GameApp`. Ưu tiên một scene duy nhất.
- `assets/prefabs/` — màn, UI, entity (root entity = sprite node).
- `assets/scripts/core/` — `GameApp`, `Res`, `Save`, `Sfx`, `Input`, `UIKit`, `Pool`.
- `assets/scripts/screens/`, `game/`, `data/` — màn, simulation + view, bảng dữ liệu.
- `assets/resources/textures|audio` — asset runtime.

## Quy ước
- Node hiển thị đến từ prefab; ref qua `@property`. Không tạo Texture2D/SpriteFrame runtime.
- Manager-driven update: chỉ màn hình gốc có `update`, gọi xuống theo thứ tự spec. Ngoại lệ: hiệu ứng UI thuần.
- Logic dùng một hệ toạ độ thống nhất, chỉ convert khi render.
- Logic (`game/`) là TS thuần: `rng` và `dt` truyền từ ngoài vào, không gọi `Math.random`/`Date.now` trong logic. Random trang trí dùng stream riêng (spec §6). Replay test ở `tests/replay/`; đỏ thì sửa code, không sửa case.
- Làm đúng công thức trong spec, không tự thêm cơ chế. Không viết comment trong code.
- State tĩnh (Pool, registry, Input) có một owner rõ ràng: `destroy()` trễ cuối frame nên `onDestroy` màn cũ chạy sau `onLoad` màn mới.
- Không chỉnh engine toàn cục bằng code (`macro`, `dynamicAtlasManager`).
- Không sửa `.meta`, `library/`, `temp/`. Scene chỉ sửa qua MCP.
- Prefab mới: `sh .claude/tools/bake/bake.sh <spec.js>` (xem README bake). Rebake đổi uuid; prefab đã wire thì sửa qua editor/MCP.

## Công cụ
- Cocos editor phải mở project. MCP Funplay port 28462, profile **full**.
- Phiên chưa nạp MCP: `sh .claude/tools/mcp.sh <tool> '<json>'`, `sh .claude/tools/mcpjs.sh <scene|editor> f.js`.
- Type-check: `sh .claude/tools/tsc.sh`.
- Preview browser: `http://localhost:7456`.

## Phân vai
Opus: phân tích, điều hướng, review. `cocos-coder`/`cocos-tester` (Sonnet): code, QA. `artist` (Sonnet): UI, asset. `researcher`/`scout`/`chore` (Haiku): nghiên cứu, tìm kiếm, việc lặp lại. `director` (Fable): chỉ khi vượt cổng Fable.

<!-- project-map -->
@.claude/map/INDEX.md
Deeper: .claude/map/ARCHITECTURE.md, .claude/map/MODULES.md (read only the section you need).
<!-- /project-map -->
