# Happy Easter — Game Spec

STATUS: APPROVED (auto, từ source)

## 0. Phạm vi
- Nguồn: `D:\BeoNH\NewGame\reference\happy-easter` (export Construct 3). Logic ở `data.json` → `project[6]` (event sheet `eventMenu`, `eventGame1`), layout ở `project[5]`, object/frame/polygon ở `project[3]`; công thức biểu thức ở cuối `scripts/c3runtime.js` (`C3_ExpressionFuncs`, từ dòng 5824). Ảnh đối chiếu: `D:\BeoNH\NewGame\screenshots\01..12`.
- Keep: menu (Play, Best), gameplay kéo-thả bắn trứng, một level duy nhất, mỗi trứng vào giỏ +10 điểm, trượt một quả là thua, gà con, khinh khí cầu tăng độ lắc, popup Lose, lưu best, 7 âm thanh.
- Dropped: splash + logo `www`/`g8`, GameDistribution ads, rate, share, biến `randomAdShow`, URL ngoài.
- Thể loại: arcade bắn vật lý. Design **1260×600 ngang**, fitWidth + fitHeight (SHOW_ALL).
- Luồng: `Boot → Menu → Game → Lose popup → Menu | Restart`.
- Toạ độ trong spec: **gốc trái-trên, y xuống, px design; góc theo độ, dương = chiều kim đồng hồ**. Đổi sang Cocos (node con của gốc giữa màn): `X = x-630`, `Y = 300-y`, `angle = -deg`.

### Quyết định tự chọn
1. Vật lý trứng/gà dùng Box2D của Cocos (source cũng là Box2D). Luật chơi là TS thuần, nhận pose + contact từ view. Vì quỹ đạo do engine tính nên không có replay test (§8), thay bằng unit test.
2. Chuyển động theo tick của source (khinh khí cầu ±1 px/tick) quy về 60 tick/s: ±60 px/s × dt.
3. Đổi hướng gà kiểm tra theo từng con (source dùng TriggerOnce chung nên có thể sót con thứ hai đi sát sau).
4. Chỉ bắt đầu kéo khi nhấn trúng trứng (source nhận cả khi ngón trượt ngang qua trứng).
5. Nút Restart góc trên: click sfx rồi restart ngay.
6. Điểm hiện khi đang chơi trên giỏ trang trí `Live` (label `hudScoreLabel`, cập nhật khi đổi) và ở popup Lose (lệch source theo yêu cầu tích hợp platform).
7. Bỏ ảnh `checkGoal/hard` (40×20, nằm khuất sau giỏ), chỉ giữ vùng va chạm.
8. Một ngón tay tại một thời điểm; ngón thứ hai bị bỏ qua.
9. `TOUCH_CANCEL` tính như nhả tay (bắn): Cocos phát sự kiện này cả khi thả con trỏ ngoài khung game, nên huỷ cú kéo sẽ làm mất cú bắn sát mép.

### Letterbox
Không có viền đen. Với `V` = vùng nhìn thấy (≥ 1260×600): `bg` scale cover `V`; `grass` lặp ngang phủ hết bề rộng `V`; dưới y=640 tô `Graphics`/sprite màu xanh cỏ (lấy màu đáy `grass.png`) tới đáy `V`. Nút góc trên bám mép trái/trên của `V`; chữ Best ở menu bám mép phải/trên. Ground rộng phủ `V`. Kiểm tra "ra ngoài màn" dùng `V`.

## 1. Asset
Tách bằng `tools/extract_assets.py` vào `assets/resources/textures|audio`, kích thước gốc + anchor + polygon ở `tools/sprite_defs.json` (polygon: px ảnh gốc, tính từ origin, y xuống). Nguồn: folder game gốc, quyền sử dụng do user quản lý. Animation nằm trong folder `<name>/<name>_NN.png`, canvas đã chuẩn hoá nên anchor cố định.

| Tên | Scale hiển thị | Anchor Cocos (x,y) | Ghi chú |
|---|---|---|---|
| bg | 1 | 0,1 | 1260×600 |
| bunny (23f, 24fps loop) | 0.8 | 0.128571, 0.380463 | thỏ người chơi |
| hand | 0.2 | 0.024331, 0.717391 | đầu tay = image point cách origin (80.2, 6.0) px sau scale, trong hệ xoay của tay |
| egg (f0) | 0.3 | 0.522388, 0.494024 | |
| parachut | 0.7 | 0.5, 0.623620 | |
| basket | 0.7 | 0.498305, 0.428571 | giỏ khí cầu |
| balloonBunny (23f, 24fps loop) | 0.755915 | 0.506383, 0.515385 | game + menu |
| chick (12f, 24fps loop) | 1 | 0.476190, 0.507937 | hướng mặt trái |
| grass 390×80 | 1 | lặp ngang | |
| dot | 0.5 | 0.5,0.5 | 7.5 px |
| btnPlay | 0.5 | 0.5,0.5 | |
| btnBack | 0.4 | 0.448370, 0.552083 | |
| btnRestartTop | 0.4 | 0.5,0.5 | |
| gameOverPanel | 0.8 | 0.5,0.5 | |
| btnMenu / btnRestart | 0.6 | 0.5,0.5 | |
| fxFlower, fxStar | theo particle | 0.5,0.5 | |

Chữ: font hệ thống Arial, bold, 43 px (32pt của source).

## 2. Save data
`localStorage` key `happyeaster.save`, JSON `{ best: number }`, mặc định 0. Ghi khi phá best ở §5.9. Đọc lỗi → mặc định.

## 3. Bảng dữ liệu
| Frame trứng | 0 |
|---|---|
| Biên độ lắc ban đầu | 5° |
| Trần biên độ lắc | 10° |
| Offset vùng goal so với giỏ | (1, −115) |
| Polygon goal (px design, quanh tâm goal) | (−5.29,35.53) (58.96,35.53) (43.84,130.02) (−5.29,130.02) |
| Thỏ trên khí cầu | có |
| Điểm mỗi goal | 10 |

## 4. Màn hình
### 4.1 Menu
Lớp dưới → trên: bg, parachut (630,−40), balloonBunny (620,280), basket (630,400), chữ Best, btnPlay (630,440), grass (y 560..640).
- Khí cầu + thỏ + giỏ nhấp nhô cùng nhau: `y = y0 + 20·sin(2π·t/2)`.
- btnPlay phập phồng: bề rộng `214.5 + 8·sin(2π·t)`, cao theo tỉ lệ.
- Best: `Best: N`, trắng, căn phải tại (mép phải V − 40), đỉnh chữ tại mép trên V + 20.
- Bấm nút: sfx `click`, opacity 60% trong 0.1 s rồi về 100%. Play: 0.2 s sau vào game.

### 4.2 Game
Lớp dưới → trên: bg, parachut, bunny (302,411), hand (333,402), balloonBunny/goal, live (397,495; trang trí tĩnh, frame `liveEasy_00`, không gắn mạng), egg, basket, chick, grass, held egg (trứng trên tay), fx, dots, btnBack (V.left+60, V.top+60), btnRestartTop (V.left+60, V.top+160), popup, pausePopup (trên cùng).
- Dots nằm trên cảnh, dưới nút. Trứng nằm ngay sau `basket`. Gà ngay sau `grass`.
- btnBack: mở Pause popup (director.pause, hiện ngay không tween; Resume tiếp tục, Menu về Menu, cả hai director.resume trước). btnRestartTop: click, restart ngay.
- Menu có thêm btnRank, btnHistory, btnGuide mở RankPopup, HistoryPopup, GuidePopup (§9).

### 4.3 Popup Lose
gameOverPanel (630,300), btnMenu (540,520), btnRestart (740,520), điểm (630,290) màu #008080, best (630,380) màu #00CACA, căn giữa.
- Bấm: click, opacity 60% 0.1 s → 100%, 0.2 s nữa thì Restart / về Menu. Chặn bấm đúp.
- Không có nền tối, cảnh phía sau vẫn chạy (khí cầu, gà).

## 5. Gameplay
### 5.1 Biến & reset
`BUNNY=(302,411)`, `HAND=(333,402)`, `SCALE=7.1`, `G=500 px/s²`, `score=0`, khí cầu `y=120, x=1000, dir=lên, phase=0`, góc tay ban đầu 148.83°. Trứng đầu tiên có sẵn tại BUNNY, hiện ngay.

### 5.2 Thứ tự mỗi step (theo dt thật, kẹp dt ≤ 1/30)
1. Nhận pose + contact của trứng từ vật lý (nếu đang bay).
2. Timer (hồi trứng, thua sau trượt, mở popup).
3. Khí cầu (§5.4).
4. Ngắm (§5.3) / hiện trứng.
5. Goal (§5.5) → ground → ra ngoài màn. Một trứng chỉ được giải quyết **một lần**; goal ưu tiên hơn ground, ground ưu tiên hơn ra ngoài.
6. Gà (§5.4).

### 5.3 Ngắm & bắn
- Nhấn trong trứng (polygon trứng, hoặc hộp bao để dễ bấm) → kéo, giữ offset lúc nhấn. Trứng theo ngón tay không giới hạn.
- Trong khi kéo: tay xoay hướng về trứng (`atan2(egg−HAND)`); `d = |egg − HAND|`:
  - `d ≤ 82`: hiện trứng tại vị trí kéo, ẩn held egg.
  - `d > 82`: ẩn trứng, hiện held egg tại đầu tay (không xoay theo tay).
- Vận tốc: `v = 7.1 × (BUNNY − egg)` px/s (y xuống).
- 27 chấm quỹ đạo, `i=1..27`, `t=i/3`: `x = egg.x + t·(BUNNY.x−egg.x)`, `y = egg.y + t·(BUNNY.y−egg.y) + 5·t²`. Chấm có `y > 820` thì ẩn. Chấm hiện khi kéo, ẩn khi bắn.
- Bắn khi **nhả tay** (vận tốc góc −360°/s tức ngược chiều kim đồng hồ) hoặc khi **d > 300** lúc đang kéo (tự bắn, vận tốc góc 0). sfx `launch`.
- Sau khi bắn: nếu trứng đang ẩn thì vẫn ẩn + held egg hiện, tới khi `d ≤ 82` thì hiện trứng, ẩn held egg (giữ vậy tới hết lượt bay).
- Chạm nhẹ rồi nhả → trứng rơi gần như thẳng đứng → trượt, thua.

### 5.4 Entity
- **Khí cầu**: `y` đi 60 px/s; `y < −140` → đi xuống; `y > 100` → đi lên. Góc `A = mag·sin(2π·t/3)`. Giỏ tại `P + rot(A)·(0, 447.3)`, góc A. Goal tại `giỏ + rot(A)·offset`, **góc 0**. Mỗi lần ghi điểm: `mag += 1` nếu `mag < trần`.
- **Body tĩnh**: parachut, basket (polygon ×0.7; basket lõm hình cốc), ground (mặt trên y=600, dày 40). friction 0.5, restitution 0.2, density 1.
- **Trứng**: dynamic, polygon ×0.3, density 5, friction 0.5, restitution 0.5, angularDamping 0.1, linearDamping 0, bullet, không sleep. Chỉ có body khi đang bay.
- **Gà**: sinh tại chỗ trứng vỡ; dynamic, fixedRotation, hộp (−19,−31)..(21,29), density 1, friction 1, restitution 0.2, linearDamping 0.1. Mỗi step đặt vận tốc `(±100, 0)` px/s. Ban đầu đi trái; `x < 360` → đi phải (lật ảnh); `x > 900` → đi trái. Huỷ khi ra hẳn ngoài màn. Không giới hạn số lượng (tối đa 4).
- Cặp va chạm: trứng–khí cầu/giỏ/ground; gà–khí cầu/giỏ/ground. Trứng–gà, gà–gà: không.

### 5.5 Va chạm
- Goal là overlap thuần (polygon trứng đã xoay vs polygon goal, SAT), không phải body. Điều kiện: trứng đang bay và đang hiện.
- Goal: sfx `star`, fx sao tại trứng, huỷ trứng, `score += 10`, tăng biên độ lắc, 0.5 s sau có trứng mới tại BUNNY.
- Ground: sfx `crack`, fx hoa + 1 gà tại trứng, huỷ trứng, trượt (0.5 s sau thua).
- Ra ngoài màn: hộp bao của trứng nằm hẳn ngoài `V` (kể cả cạnh trên) → huỷ, trượt (0.5 s sau thua). Không có sfx riêng.
- Chạm khí cầu/giỏ (begin contact): sfx `coll`.
- Trượt (ground hoặc ra ngoài): 0.5 s sau → §5.9, không sinh trứng mới.

### 5.7 Hiệu ứng (burst một lần, sống 1 s, alpha `1−age`, hướng ngẫu nhiên 360°)
| | số hạt | tốc độ | size | grow/s | trọng lực | gia tốc | nhiễu tốc độ/s |
|---|---|---|---|---|---|---|---|
| hoa (vỡ) | 10 | 100±10 | 32±8 | 5±2.5 | 0 | 0 | ±50 |
| sao (điểm) | 15 | 150±25 | 32 | 0 | 0 | −150 | ±400 |

Gia tốc áp vào tốc độ dọc hướng bay. `±` = phân phối đều.

### 5.8 Âm thanh
launch, coll, crack, star, lose, click. Volume 1, không loop, không nhạc nền. Restart/về Menu huỷ mọi timer nên không có tiếng trễ.

### 5.9 Kết thúc
Trượt: không sinh trứng, `over = true`, sfx `lose`, ẩn btnBack + btnRestartTop, 1.5 s sau hiện popup. Khi popup mở: nếu `score > best` → `best = score`, lưu, chữ best nháy (ẩn 0.1 s / hiện 0.1 s) trong 5 s.

## 6. RNG
Chỉ dùng cho particle trang trí. Gameplay không có random.

## 8. Test
Không replay (xem §0 mục 1). Unit test logic bằng node, ngoài `assets/`: `node tests/run.mjs`.

## 9. Platform (Batta)
- Host: `https://${url_api}/game-service/api-minigame` (URL param `url_api`); mọi request POST JSON, tự gắn URL params + `source` + `game_name` (`NetworkManager`, GAME_KEY `happy-easter`).
- Boot: có URL param `token` thì `/login {token}` → `username`; sau đó `/getHighestScore {username}` → `yourInfo.numScore` ghi vào Best (server là nguồn best khi đã login). Save key `happyeaster.save_<username>` khi login, `happyeaster.save` khi offline.
- Hết ván (Lose popup mở), đã login: `/saveScore {username, score, time}`; time = tổng dt của ván làm tròn giây.
- Rank: `/getRankList {username}` → `board[] {name,numScore}`, `yourInfo`. History: `/getHistory {username}` → `history[] {date,numTime,numScore}`.
- Offline (không token hoặc request lỗi): game chơi bình thường; popup list hiện `OFFLINE`, `LOADING...`, `NO DATA`.
