import {
    _decorator, Collider2D, Component, Contact2DType, EventTouch, instantiate, Label, Node, PhysicsSystem2D,
    PolygonCollider2D, Prefab, RigidBody2D, Sprite, Vec2, Vec3, view,
} from 'cc';
import { BurstFx } from '../core/BurstFx';
import { NetworkManager } from '../core/NetworkManager';
import { Res } from '../core/Res';
import { Save } from '../core/Save';
import { Sfx } from '../core/Sfx';
import { UiButton } from '../core/UiButton';
import { readView } from '../core/ViewFit';
import type { ViewRect } from '../core/ViewFit';
import type { GameApp } from '../core/GameApp';
import {
    BASKET_POLY, BODY, CHICK_MAX, CHICK_POLY, CHICK_SPEED, DESIGN_H, DESIGN_W, DOT_COUNT, EGG_POLYS, GRAVITY,
    LEVEL, PARACHUT_POLY,
} from '../data/GameConfig';
import type { LevelConfig } from '../data/GameConfig';
import { GameLogic, nextChickDir } from '../game/GameLogic';
import { PausePopup } from './PausePopup';

const { ccclass, property } = _decorator;

export const GROUP_STATIC = 1 << 1;
export const GROUP_EGG = 1 << 2;
export const GROUP_CHICK = 1 << 3;
export const TAG_GROUND = 1;
export const TAG_BALLOON = 2;

const PTM = 32;
const DEG_TO_RAD = Math.PI / 180;
const QUEUE_SIZE = 32;
const KIND_DOWN = 1;
const KIND_MOVE = 2;
const KIND_UP = 3;
const BLINK_TOGGLES = 49;
const BLINK_INTERVAL = 0.1;

export function configurePhysics(): void {
    const physics = PhysicsSystem2D.instance;
    physics.gravity = new Vec2(0, -GRAVITY);
    physics.maxSubSteps = 3;
    physics.fixedTimeStep = 1 / 60;
    const matrix = physics.collisionMatrix as unknown as { [group: number]: number };
    matrix[GROUP_STATIC] = GROUP_EGG | GROUP_CHICK;
    matrix[GROUP_EGG] = GROUP_STATIC;
    matrix[GROUP_CHICK] = GROUP_STATIC;
}

function applyMaterial(collider: Collider2D, density: number, friction: number, restitution: number): void {
    collider.density = density;
    collider.friction = friction;
    collider.restitution = restitution;
}

function toPoints(poly: number[]): Vec2[] {
    const out: Vec2[] = [];
    for (let i = 0; i + 1 < poly.length; i += 2) out.push(new Vec2(poly[i], -poly[i + 1]));
    return out;
}

@ccclass('GameScreen')
export class GameScreen extends Component {
    @property(Node)
    touchNode: Node | null = null;

    @property(Node)
    parachutNode: Node | null = null;

    @property(Node)
    basketNode: Node | null = null;

    @property(Node)
    balloonBunnyNode: Node | null = null;

    @property(Node)
    handNode: Node | null = null;

    @property(Node)
    eggNode: Node | null = null;

    @property(Node)
    heldEggNode: Node | null = null;

    @property(Node)
    groundNode: Node | null = null;

    @property(Node)
    chicksNode: Node | null = null;

    @property(Node)
    dotsNode: Node | null = null;

    @property(Node)
    popupNode: Node | null = null;

    @property(Prefab)
    chickPrefab: Prefab | null = null;

    @property(UiButton)
    btnBack: UiButton | null = null;

    @property(UiButton)
    btnRestartTop: UiButton | null = null;

    @property(UiButton)
    btnMenu: UiButton | null = null;

    @property(UiButton)
    btnRestart: UiButton | null = null;

    @property(Label)
    scoreLabel: Label | null = null;

    @property(Label)
    bestLabel: Label | null = null;

    @property(Label)
    hudScoreLabel: Label | null = null;

    @property(PausePopup)
    pausePopup: PausePopup | null = null;

    @property(BurstFx)
    fxFlower: BurstFx | null = null;

    @property(BurstFx)
    fxStar: BurstFx | null = null;

    private app: GameApp | null = null;
    private logic: GameLogic | null = null;
    private cfg: LevelConfig = LEVEL;
    private view: ViewRect = { left: 0, top: 0, right: DESIGN_W, bottom: DESIGN_H };

    private eggSprite: Sprite | null = null;
    private eggBody: RigidBody2D | null = null;
    private eggCollider: PolygonCollider2D | null = null;
    private eggShown = true;
    private heldShown = false;
    private flightSerial = 0;
    private dotNodes: Node[] = [];
    private dotOn: boolean[] = [];

    private chickNodes: Node[] = [];
    private chickBodies: RigidBody2D[] = [];
    private chickFlips: Node[] = [];
    private chickDir: number[] = [];
    private chickOn: boolean[] = [];
    private chickVelocity = new Vec2();

    private queueKind = new Int8Array(QUEUE_SIZE);
    private queueX = new Float32Array(QUEUE_SIZE);
    private queueY = new Float32Array(QUEUE_SIZE);
    private queueCount = 0;
    private touchId = -1;
    private uiPoint = new Vec2();
    private rootPoint = new Vec3();

    private playSeconds = 0;
    private shownScore = -1;
    private blinkLeft = 0;
    private bodyVelocity = new Vec2();

    setup(app: GameApp): void {
        this.app = app;
        this.cfg = LEVEL;
        const cfg = this.cfg;
        this.logic = new GameLogic(Save.best);
        readView(this.view);
        this.logic.setBounds(this.view.left, this.view.top, this.view.right, this.view.bottom);

        const eggFrame = Res.frame('egg/egg_0' + cfg.eggFrame);
        this.eggNode!.getComponent(Sprite)!.spriteFrame = eggFrame;
        this.heldEggNode!.getComponent(Sprite)!.spriteFrame = eggFrame;
        const eggCollider = this.eggNode!.getComponent(PolygonCollider2D)!;
        eggCollider.points = toPoints(EGG_POLYS[cfg.eggFrame]);
        applyMaterial(eggCollider, BODY.eggDensity, BODY.eggFriction, BODY.eggRestitution);
        this.eggNode!.getComponent(RigidBody2D)!.angularDamping = BODY.eggAngularDamping;
        const parachut = this.parachutNode!.getComponent(PolygonCollider2D)!;
        parachut.points = toPoints(PARACHUT_POLY);
        applyMaterial(parachut, BODY.density, BODY.friction, BODY.restitution);
        const basket = this.basketNode!.getComponent(PolygonCollider2D)!;
        basket.points = toPoints(BASKET_POLY);
        applyMaterial(basket, BODY.density, BODY.friction, BODY.restitution);
        applyMaterial(this.groundNode!.getComponent(Collider2D)!, BODY.density, BODY.friction, BODY.restitution);
        this.balloonBunnyNode!.active = cfg.balloonBunny;

        for (let i = 0; i < CHICK_MAX; i++) {
            const node = instantiate(this.chickPrefab!);
            const collider = node.getComponent(PolygonCollider2D)!;
            collider.points = toPoints(CHICK_POLY);
            applyMaterial(collider, BODY.chickDensity, BODY.chickFriction, BODY.chickRestitution);
            node.getComponent(RigidBody2D)!.linearDamping = BODY.chickLinearDamping;
            node.active = false;
            this.chicksNode!.addChild(node);
            this.chickNodes.push(node);
            this.chickBodies.push(node.getComponent(RigidBody2D)!);
            this.chickFlips.push(node.getChildByName('Sprite')!);
            this.chickDir.push(-1);
            this.chickOn.push(false);
        }
    }

    protected onLoad(): void {
        this.eggSprite = this.eggNode!.getComponent(Sprite);
        this.eggBody = this.eggNode!.getComponent(RigidBody2D);
        this.eggCollider = this.eggNode!.getComponent(PolygonCollider2D);
        const dots = this.dotsNode!.children;
        for (let i = 0; i < DOT_COUNT && i < dots.length; i++) {
            this.dotNodes.push(dots[i]);
            this.dotOn.push(false);
            dots[i].active = false;
        }
        this.heldEggNode!.active = false;
        this.popupNode!.active = false;
        this.hudScoreLabel!.string = '0';
        this.shownScore = 0;
        this.pausePopup!.node.active = false;
        this.pausePopup!.onMenu = () => this.app!.showMenu();
        this.btnBack!.immediate = true;
        this.btnBack!.lockAfterClick = false;
        this.btnBack!.onClick = () => this.pausePopup!.open();
        this.btnRestartTop!.onClick = () => this.app!.startGame();
        this.btnMenu!.onClick = () => this.app!.showMenu();
        this.btnRestart!.onClick = () => this.app!.startGame();
    }

    protected onEnable(): void {
        const touch = this.touchNode!;
        touch.on(Node.EventType.TOUCH_START, this.onTouchStart, this);
        touch.on(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        touch.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        touch.on(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
        this.eggCollider!.on(Contact2DType.BEGIN_CONTACT, this.onEggContact, this);
        view.on('canvas-resize', this.onViewResize, this);
    }

    protected onDisable(): void {
        const touch = this.touchNode!;
        touch.off(Node.EventType.TOUCH_START, this.onTouchStart, this);
        touch.off(Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        touch.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        touch.off(Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
        this.eggCollider!.off(Contact2DType.BEGIN_CONTACT, this.onEggContact, this);
        view.off('canvas-resize', this.onViewResize, this);
        this.unscheduleAllCallbacks();
    }

    protected onDestroy(): void {
        this.logic = null;
        this.app = null;
    }

    private onViewResize(): void {
        readView(this.view);
        if (this.logic) this.logic.setBounds(this.view.left, this.view.top, this.view.right, this.view.bottom);
    }

    private push(kind: number, e: EventTouch): void {
        let slot = this.queueCount;
        if (slot >= QUEUE_SIZE) {
            if (kind === KIND_MOVE) return;
            slot = QUEUE_SIZE - 1;
        } else {
            this.queueCount++;
        }
        e.getUILocation(this.uiPoint);
        this.node.getWorldPosition(this.rootPoint);
        this.queueKind[slot] = kind;
        this.queueX[slot] = this.uiPoint.x - this.rootPoint.x;
        this.queueY[slot] = this.rootPoint.y - this.uiPoint.y;
    }

    private onTouchStart(e: EventTouch): void {
        if (this.touchId !== -1) return;
        this.touchId = e.getID();
        this.push(KIND_DOWN, e);
    }

    private onTouchMove(e: EventTouch): void {
        if (e.getID() !== this.touchId) return;
        this.push(KIND_MOVE, e);
    }

    private onTouchEnd(e: EventTouch): void {
        if (e.getID() !== this.touchId) return;
        this.touchId = -1;
        this.push(KIND_UP, e);
    }

    private onEggContact(_self: Collider2D, other: Collider2D): void {
        if (this.logic) this.logic.notifyEggContact(other.tag === TAG_GROUND ? 'ground' : 'balloon', this.flightSerial);
    }

    protected update(dt: number): void {
        const lg = this.logic;
        if (!lg) return;
        this.drainInput(lg);
        if (lg.egg.phase === 'flying') {
            const p = this.eggNode!.position;
            lg.setEggPose(p.x, -p.y, -this.eggNode!.angle);
        }
        this.playSeconds += dt;
        lg.step(dt);
        this.consumeEvents(lg);
        lg.clearEvents();
        if (lg.score !== this.shownScore) {
            this.shownScore = lg.score;
            this.hudScoreLabel!.string = '' + lg.score;
        }
        this.syncView(lg);
        this.updateChicks();
        this.fxFlower!.tick(dt);
        this.fxStar!.tick(dt);
    }

    private drainInput(lg: GameLogic): void {
        for (let i = 0; i < this.queueCount; i++) {
            const kind = this.queueKind[i];
            if (kind === KIND_DOWN) lg.pointerDown(this.queueX[i], this.queueY[i]);
            else if (kind === KIND_MOVE) lg.pointerMove(this.queueX[i], this.queueY[i]);
            else lg.pointerUp();
        }
        this.queueCount = 0;
    }

    private consumeEvents(lg: GameLogic): void {
        for (let i = 0; i < lg.eventCount; i++) {
            const ev = lg.events[i];
            switch (ev.type) {
                case 'launch': {
                    const egg = this.eggNode!;
                    egg.setPosition(ev.x, -ev.y, 0);
                    egg.angle = -lg.egg.angle;
                    this.flightSerial = ev.serial;
                    this.eggBody!.enabled = true;
                    this.bodyVelocity.set(ev.vx / PTM, -ev.vy / PTM);
                    this.eggBody!.linearVelocity = this.bodyVelocity;
                    this.eggBody!.angularVelocity = -ev.angularVelocityDeg * DEG_TO_RAD;
                    this.eggBody!.wakeUp();
                    break;
                }
                case 'eggRemoved':
                    this.eggBody!.enabled = false;
                    break;
                case 'eggSpawned':
                    this.eggNode!.angle = 0;
                    break;
                case 'sfx':
                    Sfx.play(ev.name);
                    break;
                case 'burst':
                    if (ev.kind === 'star') this.fxStar!.emit(ev.x, ev.y);
                    else this.fxFlower!.emit(ev.x, ev.y);
                    break;
                case 'chickSpawn':
                    this.spawnChick(ev.x, ev.y);
                    break;
                case 'gameOver':
                    this.btnBack!.node.active = false;
                    this.btnRestartTop!.node.active = false;
                    break;
                case 'popupOpen':
                    this.openPopup(ev.score, ev.best, ev.isNewBest);
                    break;
            }
        }
    }

    private openPopup(score: number, best: number, isNewBest: boolean): void {
        this.popupNode!.active = true;
        this.scoreLabel!.string = '' + score;
        this.bestLabel!.string = '' + best;
        if (Save.userName) {
            void NetworkManager.instance.httpPost('/saveScore', {
                username: Save.userName, score, time: Math.round(this.playSeconds),
            });
        }
        if (!isNewBest) return;
        Save.setBest(best);
        this.blinkLeft = BLINK_TOGGLES;
        this.bestLabel!.node.active = false;
        this.schedule(this.blinkBest, BLINK_INTERVAL, BLINK_TOGGLES - 1);
    }

    private blinkBest(): void {
        this.blinkLeft--;
        this.bestLabel!.node.active = this.blinkLeft % 2 === 0;
    }

    private syncView(lg: GameLogic): void {
        const e = lg.egg;
        if (e.phase !== 'flying') this.eggNode!.setPosition(e.x, -e.y, 0);
        if (this.eggShown !== e.visible) {
            this.eggShown = e.visible;
            this.eggSprite!.enabled = e.visible;
        }
        const h = lg.heldEgg;
        if (this.heldShown !== h.visible) {
            this.heldShown = h.visible;
            this.heldEggNode!.active = h.visible;
        }
        if (h.visible) this.heldEggNode!.setPosition(h.x, -h.y, 0);
        this.handNode!.angle = -lg.handAngle;

        const b = lg.balloon;
        this.parachutNode!.setPosition(b.x, -b.y, 0);
        this.parachutNode!.angle = -b.angle;
        const k = lg.basket;
        this.basketNode!.setPosition(k.x, -k.y, 0);
        this.basketNode!.angle = -k.angle;
        if (this.cfg.balloonBunny) this.balloonBunnyNode!.setPosition(lg.goal.x, -lg.goal.y, 0);

        for (let i = 0; i < this.dotNodes.length; i++) {
            const d = lg.dots[i];
            const on = lg.dotsVisible && d.visible;
            if (on) this.dotNodes[i].setPosition(d.x, -d.y, 0);
            if (this.dotOn[i] !== on) {
                this.dotOn[i] = on;
                this.dotNodes[i].active = on;
            }
        }
    }

    private spawnChick(x: number, y: number): void {
        for (let i = 0; i < this.chickNodes.length; i++) {
            if (this.chickOn[i]) continue;
            this.chickOn[i] = true;
            this.chickDir[i] = -1;
            this.chickFlips[i].setScale(1, 1, 1);
            this.chickNodes[i].setPosition(x, -y, 0);
            this.chickNodes[i].active = true;
            return;
        }
    }

    private updateChicks(): void {
        const left = this.view.left;
        const right = this.view.right;
        for (let i = 0; i < this.chickNodes.length; i++) {
            if (!this.chickOn[i]) continue;
            const node = this.chickNodes[i];
            const x = node.position.x;
            const dir = nextChickDir(x, this.chickDir[i]);
            if (dir !== this.chickDir[i]) {
                this.chickDir[i] = dir;
                this.chickFlips[i].setScale(dir > 0 ? -1 : 1, 1, 1);
            }
            this.chickVelocity.set((dir * CHICK_SPEED) / PTM, 0);
            this.chickBodies[i].linearVelocity = this.chickVelocity;
            if (x + 40 < left || x - 40 > right) {
                this.chickOn[i] = false;
                node.active = false;
            }
        }
    }
}
