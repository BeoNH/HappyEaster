const CHICK_UUID = '06f6e8f6-dec8-4e36-83d1-0480196208c0';
const UU = {
  bg: '3e5c38f9-bcbf-4cc9-b353-b263db0e2830@f9941',
  parachut: '258ed0d0-ae0c-489f-bd68-1bf1a768063f@f9941',
  basket: 'ca3fb42a-0eb9-42fc-bf7e-d4e95be28e94@f9941',
  hand: '08e789b9-37c3-4efd-b7ac-0621d960c120@f9941',
  grass: '3f400bfe-ed1f-4734-b728-d8888071afa2@f9941',
  dot: '375660d3-1aba-4a36-bb73-75e2a672ffff@f9941',
  btnPlay: '148bf5d5-222a-42b5-97bc-90f615da012d@f9941',
  btnBack: '9aca134d-b6fc-4b74-92b0-5a087bbd2cdb@f9941',
  btnRestartTop: '3b2e2c65-1f03-4fb7-a116-3d3bdff494f2@f9941',
  btnMenu: '1ed6796f-22ca-426a-9598-84cb736f9c2b@f9941',
  btnRestart: '5884b4fd-9e03-45ec-8bcc-102e76c995df@f9941',
  gameOverPanel: 'ddd9a385-6c08-447d-96a5-31e30f6662c3@f9941',
  fxFlower: '35763a01-497a-4277-aacc-254c07c9aa7b@f9941',
  fxStar: '156abbf8-e21e-4f25-9093-76ea7d09b799@f9941',
  bunny: 'a50d17f3-35f5-4629-8bac-85ae602ace16@f9941',
  balloonBunny: 'f465517a-80fe-401b-b1f7-4ff9c5e5bafa@f9941',
  chick: '7baf547a-272e-4385-9c04-5be637b3b767@f9941',
  egg: '6bddf3e0-2d52-4adb-89cd-30c047385ba9@f9941',
  liveEasy: 'f433943b-de7c-453f-b35c-ac389001bbce@f9941',
  modeEasy: 'e2697776-e159-481a-b52d-b307d50806c4@f9941',
  modeHard: 'f57a0abc-0501-4e29-b1bc-304c13abfc72@f9941',
};
const TEX = {};
for (const k of Object.keys(UU)) TEX[k] = await _load(UU[k]);
const mk = (parent, name, key, x, y, w, h, ax, ay) => {
  const [n, ut] = _node(parent, name);
  if (key) {
    const sp = n.addComponent(C.Sprite);
    sp.sizeMode = C.Sprite.SizeMode.CUSTOM;
    sp.spriteFrame = TEX[key];
  }
  ut.setContentSize(w, h);
  ut.setAnchorPoint(ax, ay);
  n.setPosition(x, -y, 0);
  return n;
};
const add = (n, name) => n.addComponent(C.js.getClassByName(name));
const fade = (n) => n.addComponent(C.UIOpacity);
const anim = (n, folder, count, fps) => { const a = add(n, 'FrameAnim'); a.folder = folder; a.count = count; a.fps = fps; return a; };
const btn = (n, delay, lock) => { fade(n); const b = add(n, 'UiButton'); b.delay = delay; b.lockAfterClick = lock; return b; };
const fit = (n, kind, h, v, ox, oy) => { const f = add(n, 'ViewFit'); f.kind = kind; f.horizontal = h || 0; f.vertical = v || 0; f.offsetX = ox || 0; f.offsetY = oy || 0; return f; };
const body = (n, type, extra) => { const rb = n.addComponent(C.RigidBody2D); rb.type = type; Object.assign(rb, extra || {}); return rb; };
const poly = (n, group, tag) => { const c = n.addComponent(C.PolygonCollider2D); c.group = group; c.tag = tag; return c; };
const spriteOf = (n) => n.getComponent(C.Sprite);
const grassPair = (parent) => {
  const fill = group(parent, 'GrassFill', { w: 0, h: 0, x: 0, y: 0 });
  fill.addComponent(C.Graphics);
  fit(fill, 3);
  const g = mk(parent, 'Grass', 'grass', 630, 600, 1260, 80, 0.5, 0.5);
  spriteOf(g).type = C.Sprite.Type.TILED;
  fit(g, 2);
  return g;
};
const STATIC = C.ERigidBody2DType.Static;
const DYNAMIC = C.ERigidBody2DType.Dynamic;
const chickPrefab = await _load(CHICK_UUID);
const touch = group(root, 'Touch', { w: 4000, h: 4000, x: 630, y: 300 });
const ground = group(root, 'Ground', { w: 8000, h: 40, x: 630, y: 620 });
body(ground, STATIC);
const gc = ground.addComponent(C.BoxCollider2D);
gc.size = new C.Size(8000, 40);
gc.group = 2;
gc.tag = 1;
const bg = mk(root, 'Bg', 'bg', 630, 300, 1260, 600, 0.5, 0.5);
fit(bg, 1);
const parachut = mk(root, 'Parachut', 'parachut', 1000, 120, 497, 634.2, 0.5, 0.62362);
body(parachut, STATIC);
poly(parachut, 2, 2);
const bunny = mk(root, 'Bunny', 'bunny', 302, 411, 168, 311.2, 0.128571, 0.380463);
anim(bunny, 'bunny', 23, 24);
const hand = mk(root, 'Hand', 'hand', 333, 402, 82.2, 27.6, 0.024331, 0.717391);
hand.angle = -148.83;
const balloonBunny = mk(root, 'BalloonBunny', 'balloonBunny', 620, 280, 177.64, 294.81, 0.506383, 0.515385);
anim(balloonBunny, 'balloonBunny', 23, 24);
const live = mk(root, 'Live', 'liveEasy', 397, 495, 192, 169, 0.5, 0.60355);
spriteOf(live).sizeMode = C.Sprite.SizeMode.RAW;
const egg = mk(root, 'Egg', 'egg', 302, 411, 60.3, 75.3, 0.522388, 0.494024);
const eggBody = body(egg, DYNAMIC, { bullet: true, allowSleep: false, enabledContactListener: true });
eggBody.enabled = false;
poly(egg, 4, 0);
const basket = mk(root, 'Basket', 'basket', 630, 400, 206.5, 127.4, 0.498305, 0.428571);
body(basket, STATIC);
poly(basket, 2, 2);
const chicks = group(root, 'Chicks', { w: 0, h: 0, x: 0, y: 0 });
grassPair(root);
const held = mk(root, 'HeldEgg', 'egg', 0, 0, 60.3, 75.3, 0.522388, 0.494024);
held.active = false;
const fxFlower = group(root, 'FxFlower', { w: 0, h: 0, x: 0, y: 0 });
const flowerFx = add(fxFlower, 'BurstFx');
flowerFx.kind = 0;
for (let i = 0; i < 20; i++) { const p = mk(fxFlower, 'p', 'fxFlower', 0, 0, 32, 32, 0.5, 0.5); fade(p); p.active = false; }
const fxStar = group(root, 'FxStar', { w: 0, h: 0, x: 0, y: 0 });
const starFx = add(fxStar, 'BurstFx');
starFx.kind = 1;
for (let i = 0; i < 30; i++) { const p = mk(fxStar, 'p', 'fxStar', 0, 0, 32, 32, 0.5, 0.5); fade(p); p.active = false; }
const dots = group(root, 'Dots', { w: 0, h: 0, x: 0, y: 0 });
for (let i = 0; i < 27; i++) { const d = mk(dots, 'd', 'dot', 0, 0, 7.5, 7.5, 0.5, 0.5); d.active = false; }
const backNode = mk(root, 'BtnBack', 'btnBack', 60, 60, 73.6, 76.8, 0.44837, 0.552083);
const back = btn(backNode, 0.3, true);
fit(backNode, 0, 1, 1, 60, 60);
const topNode = mk(root, 'BtnRestartTop', 'btnRestartTop', 60, 160, 73.6, 76.8, 0.5, 0.5);
const top = btn(topNode, 0, true);
fit(topNode, 0, 1, 1, 60, 160);
const popup = group(root, 'Popup', { w: 0, h: 0, x: 0, y: 0 });
mk(popup, 'Panel', 'gameOverPanel', 630, 300, 361.6, 371.2, 0.5, 0.5);
const menuNode = mk(popup, 'BtnMenu', 'btnMenu', 540, 520, 192, 63.6, 0.5, 0.5);
const menu = btn(menuNode, 0.2, true);
const restartNode = mk(popup, 'BtnRestart', 'btnRestart', 740, 520, 192, 63.6, 0.5, 0.5);
const restart = btn(restartNode, 0.2, true);
const scoreNode = label(popup, '0', 630, 290, { size: 43, align: 'center', color: [0, 128, 128, 255] });
scoreNode.name = 'Score';
const bestNode = label(popup, '0', 630, 380, { size: 43, align: 'center', color: [0, 202, 202, 255] });
bestNode.name = 'Best';
popup.active = false;
const gs = add(root, 'GameScreen');
gs.touchNode = touch;
gs.parachutNode = parachut;
gs.basketNode = basket;
gs.balloonBunnyNode = balloonBunny;
gs.handNode = hand;
gs.liveSprite = spriteOf(live);
gs.eggNode = egg;
gs.heldEggNode = held;
gs.groundNode = ground;
gs.chicksNode = chicks;
gs.dotsNode = dots;
gs.popupNode = popup;
gs.chickPrefab = chickPrefab;
gs.btnBack = back;
gs.btnRestartTop = top;
gs.btnMenu = menu;
gs.btnRestart = restart;
gs.scoreLabel = scoreNode.getComponent(C.Label);
gs.bestLabel = bestNode.getComponent(C.Label);
gs.fxFlower = flowerFx;
gs.fxStar = starFx;
