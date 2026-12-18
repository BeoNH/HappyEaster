STATUS: PASS

Sau vòng QA (lead xử lý và chạy lại):
- BUG-1: đã sửa, đổi tên hằng trong `MenuScreen.ts`; `check_no_external.py` exit 0.
- BUG-2: chấp nhận, ghi ở spec §0 mục 9. Code không đổi.
- Chạy lại sau sửa: tsc 0 lỗi, unit test 37/37, chơi bằng chuột thật ở easy ghi được điểm, không console error, không request ngoài. Không chạy lại toàn bộ bảng dưới (chỉ đổi tên hằng).

Moi truong: preview localhost:7456 (route settings.js -> Main.scene), Playwright Chromium headless, input chuot/touch that (CDP), state chi doc. Script + anh: scratchpad `qa/` (t1..t15.py).

## Bang hang muc
| # | Hang muc | KQ | Bang chung |
|---|---|---|---|
| 1 | Menu: Easy/Hard doi nut, mode giu khi Back, Best, bam dup Play | PASS | m_hard.png/m_easy.png; sau Back `GameApp.mode`=hard; dbl-click Play -> 1 GameScreen; Best "Best: 0"; click: opacity 153 (60%) tai 19 ms, ve 255 tai 135 ms; Play doi man 257 ms, Back 318 ms (spec 0.2/0.3 s) |
| 2a | Ngang (82), tu ban >300, nha tay | PASS | d=81.9 egg hien/held an; d=82.9 egg an/held hien; d=310 giu chuot -> phase flying; nha -> launch |
| 2b | Cham quy dao khop duong bay | PASS | khoang cach dot->duong bay thuc (16 dot dau): max 3.9 px (easy), 4.3 px (hard); 27 dot |
| 2c | Ghi diem bang vat ly that, easy+hard | PASS | easy 30 diem/9 van, hard 33 diem/30 van, sfx star+launch+coll+crack+liveminus+lose+click deu phat |
| 2d | Bien do lac tang toi tran | PASS (easy) / PARTIAL (hard) | easy mag 5->6..->10 roi 10->10 (r4_easy). hard 8->..->14 (r4b_hard), CHUA cham tran 15 trong run that: **CHUA TEST runtime**, unit test 37/37 pass |
| 2e | Trung moi sau 0.5 s | PASS | do 0.499-0.526 s (10 lan) |
| 2f | Nay khoi khi cau/gio co coll | PASS | sfx `coll` 0-2 lan moi cu (t3), khong loi |
| 2g | Truot xuong dat (ga+hoa), canh phai, canh tren, cham nhe | PASS | cham nhe: roi 0.83 s, ga + mat mang; phai (maxx 1267): lf=1, khong ga, sfx launch+liveminus; tren (y=-51): lf=1, khong ga |
| 2h | Trung ket vinh vien? | PASS | ~310 cu ngau nhien+nham (easy 2x, hard 2x; 170+140), bay lau nhat 3.5 s, khong co cu >6 s, 0 STUCK |
| 3 | Ga: doi huong 360/900, lat hinh, khong lun dat, va gio thap | PASS | 3 ga x 55 s: x 289.8..901.3, doi huong tai x=900/361 moi ~5.8 s, 0 frame sai lat hinh, y tam 568.8-570 (day hop 599-600 = dat), 3 ga di dong bo (khong va nhau). Gio xuong 548 (design y) trong luc ga x>800: khong thay bat thuong (day gio hep) |
| 4 | 4 lan truot -> Lose, popup 1.5 s, diem/best, nhay, luu, reload, best thap, storage hong | PASS | lose sfx 0.50 s sau trung cuoi, popup +1.52 s; HUD an; score "1" best "1", nhay 48 toggle/5 s, cuoi hien; localStorage {"best":1}; reload -> "Best: 1"; van diem 0 khong ghi de; storage `{bad`,null,[],{"best":"x"},-5,1e999,"str" -> Best 0, 2.7 -> 2, 0 loi console |
| 5 | Restart/Back moi thoi diem | PASS | khi bay, 0.5 s cho, cua so 1.5 s (nut tren an, click khong tac dung), dbl Restart popup, dbl Menu popup, Menu roi Restart nhanh -> Menu; sau 3.5 s trang thai sach (ser 1, lf 0). 20x restart: nodes 115->115, bodies 5->5. Menu<->Game x10 khong ro ri. Khong ban nhieu launch sfx |
| 5b | Restart/Back luc dang keo (chuot 1 diem) | PASS (touch 2 ngon) | ngon 2 bam Restart/Back khi ngon 1 keo -> chuyen dung, nha ngon 1 khong gay launch o man moi |
| 6 | Touch (has_touch, CDP) | PASS | 1 ngon ban; ngon 2 chen (touchStart/Move/End ngon 2) bi bo qua, keo van tiep; touchCancel khi keo -> **ban trung** (xem BUG-2); keo ra ngoai canvas roi nha OK (phase none/ban); tap Play/Hard/Back/Restart OK |
| 7 | Ti le 1260x600,844x390,1024x768,1920x1080,390x844 | PASS | 0 pixel den o vien (248/250 mau); moi nut (Play,Easy,Hard,Best,Back,Restart,Live) nam trong man; click dung nut; keo con tro -> egg logic khop (+-1 px). Chu y: preview toolbar (hien khi hover y<45) che nut Back o 844x390 chuot -> la shell preview, touch click OK |
| 7b | Resize khi choi/trung dang bay | PASS | preview khong tu doi GameDiv khi set_viewport_size (shell), nen tu set GameDiv + event resize: bounds V cap nhat (-19..1279; -570..1830; -1063..1663), egg tiep tuc bay phase flying, ground/grass phu ca 2400x600, khong loi |
| 8 | Network + console + FPS | PASS | 737 request, 100% localhost:7456, 0 4xx/failed; console error/pageerror = 0 (tru BUG-2 do engine); FPS TB 60.0, median 16.7 ms, p99 19 ms, max 25 ms, 0 khung >33 ms (easy+hard 25 s) |
| 9 | So anh goc | PASS | menu, aim, hard start, lose, ga: vi tri/ ti le/ z-order khop (khi cau/bg khac pha chuyen dong). Dot nam duoi nut tren canh, held egg sau grass, ga sau grass |
| Phu | `node tests/run.mjs` | PASS | 37 test / 37 pass |
| Phu | `tsc.sh` | PASS | 0 project error |
| Phu | `check_no_external.py` | FAIL | exit 1, xem BUG-1 |

## Bug
- BUG-1 (minor) static check do: `python -I check_no_external.py .` exit 1, 4 hit "[analytics]" o `assets/scripts/screens/MenuScreen.ts` dong 9,12,67,69 (`BOB_AMPLITUDE`, `PULSE_AMPLITUDE` ... trung tu khoa analytics "Amplitude"). Khong co SDK that. Dong thuc te: doi ten hang (BOB_RANGE/PULSE_RANGE) la xanh. Checklist muc 9 yeu cau exit 0.
- BUG-2 (minor, tuy chon) touchCancel khi dang keo -> trung duoc ban (`TOUCH_CANCEL` bind vao `onTouchEnd`, GameScreen.ts:230) => mat mang khi he thong huy touch (vuot cu chi). Console them 1 dong error cua engine "Ignored attempt to cancel a touchcancel event with cancelable=false". Repro: mobile ctx, touchStart tren trung, touchMove, touchCancel. Spec 5.3 chi noi "nha tay". Ky vong: huy keo, dua trung ve BUNNY khong ban (hoac chap nhan va ghi vao spec).

## CHUA TEST
- Game View trong Editor (editor foreground), mat focus tab/pause/resume, xoay man hinh that.
- Tran bien do hard 15 trong choi that (max dat 14); chi co unit test.
- Checklist muc 13 replay (spec khong co), muc 14 pha co chu y (doi constant/offset roi xem test do) khong lam.
- Va cham ga-gio khi gio o thap nhat voi ga sat gio: chi quan sat qua 55 s, khong ep duoc dieu kien.
- Am thanh nghe that (chi xac nhan sfx goi dung ten/thoi diem).
