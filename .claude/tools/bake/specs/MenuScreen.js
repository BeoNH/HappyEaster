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
const bg = mk(root, 'Bg', 'bg', 630, 300, 1260, 600, 0.5, 0.5);
fit(bg, 1);
const parachut = mk(root, 'Parachut', 'parachut', 630, -40, 497, 634.2, 0.5, 0.62362);
const balloonBunny = mk(root, 'BalloonBunny', 'balloonBunny', 620, 280, 177.64, 294.81, 0.506383, 0.515385);
anim(balloonBunny, 'balloonBunny', 23, 24);
const basket = mk(root, 'Basket', 'basket', 630, 400, 206.5, 127.4, 0.498305, 0.428571);
const bestNode = label(root, 'Best: 0', 1220, 20, { size: 43, align: 'center', color: [255, 255, 255, 255] });
bestNode.name = 'Best';
const bestLabel = bestNode.getComponent(C.Label);
bestLabel.horizontalAlign = C.Label.HorizontalAlign.RIGHT;
bestNode.getComponent(C.UITransform).setAnchorPoint(1, 1);
fit(bestNode, 0, 2, 1, 40, 14);
const playNode = mk(root, 'BtnPlay', 'btnPlay', 630, 440, 214.5, 96, 0.5, 0.5);
const play = btn(playNode, 0.2, true);
grassPair(root);
const easyNode = mk(root, 'BtnEasy', 'modeEasy', 500, 540, 151, 72, 0.5, 0.5);
const easy = btn(easyNode, 0, false);
const hardNode = mk(root, 'BtnHard', 'modeHard', 760, 540, 151, 72, 0.5, 0.5);
const hard = btn(hardNode, 0, false);
const ms = add(root, 'MenuScreen');
ms.parachutNode = parachut;
ms.balloonBunnyNode = balloonBunny;
ms.basketNode = basket;
ms.btnPlay = play;
ms.btnEasy = easy;
ms.btnHard = hard;
ms.bestLabel = bestLabel;
