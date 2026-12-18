import {
    AUTO_FIRE_DIST, BALLOON_BOTTOM_Y, BALLOON_SPEED, BALLOON_START_X, BALLOON_START_Y, BALLOON_SWING_PERIOD,
    BALLOON_TOP_Y, BASKET_DROP, BUNNY_X, BUNNY_Y, CHICK_LEFT_X, CHICK_RIGHT_X, DESIGN_H, DESIGN_W, DOT_COUNT,
    DOT_GRAVITY_TERM, DOT_HIDE_Y, DOT_STEP, EGG_POLYS, HAND_START_ANGLE, HAND_TIP_X, HAND_TIP_Y, HAND_X, HAND_Y,
    LAUNCH_SCALE, LEVEL, MAX_DT, MISS_DELAY, POPUP_DELAY, RELEASE_ANGULAR_VELOCITY, RESPAWN_DELAY, SCORE_PER_GOAL,
    SHOW_DIST,
} from '../data/GameConfig';
import type { LevelConfig } from '../data/GameConfig';
import { DEG, polygonAABB, polygonsOverlap, rotatePoint, transformPolygon } from './Geom';
import type { Rect, Vec2 } from './Geom';

export type EggPhase = 'none' | 'ready' | 'dragging' | 'flying';
export type ContactKind = 'ground' | 'balloon';
export type EventType =
    | 'launch'
    | 'eggRemoved'
    | 'eggSpawned'
    | 'sfx'
    | 'burst'
    | 'chickSpawn'
    | 'gameOver'
    | 'popupOpen';

export interface GameEvent {
    type: EventType;
    x: number;
    y: number;
    vx: number;
    vy: number;
    angularVelocityDeg: number;
    serial: number;
    name: string;
    kind: string;
    score: number;
    best: number;
    isNewBest: boolean;
}

export interface EggState {
    phase: EggPhase;
    x: number;
    y: number;
    angle: number;
    visible: boolean;
    serial: number;
}

export interface Dot {
    x: number;
    y: number;
    visible: boolean;
}

const EPS = 1e-9;

export function nextChickDir(x: number, dir: number): number {
    if (x < CHICK_LEFT_X) return 1;
    if (x > CHICK_RIGHT_X) return -1;
    return dir;
}

export class GameLogic {
    readonly cfg: LevelConfig;
    best: number;
    score = 0;
    over = false;
    popupOpen = false;
    isNewBest = false;
    handAngle = HAND_START_ANGLE;
    dotsVisible = false;
    egg: EggState = { phase: 'ready', x: BUNNY_X, y: BUNNY_Y, angle: 0, visible: true, serial: 1 };
    heldEgg = { visible: false, x: 0, y: 0 };
    balloon = { x: BALLOON_START_X, y: BALLOON_START_Y, angle: 0, magnitude: 0 };
    basket = { x: 0, y: 0, angle: 0 };
    goal = { x: 0, y: 0 };
    dots: Dot[] = [];
    events: GameEvent[] = [];
    eventCount = 0;

    private left = 0;
    private top = 0;
    private right = DESIGN_W;
    private bottom = DESIGN_H;
    private grabDX = 0;
    private grabDY = 0;
    private releaseQueued = false;
    private pendingGround = false;
    private pendingBalloon = false;
    private respawnTimer = -1;
    private missTimer = -1;
    private popupTimer = -1;
    private balloonDir = -1;
    private swingTime = 0;
    private eggPoly: number[];
    private polyA: number[] = [];
    private polyB: number[] = [];
    private rect: Rect = { minX: 0, minY: 0, maxX: 0, maxY: 0 };
    private tmp: Vec2 = { x: 0, y: 0 };

    constructor(best: number) {
        this.cfg = LEVEL;
        this.best = best;
        this.eggPoly = EGG_POLYS[this.cfg.eggFrame];
        this.balloon.magnitude = this.cfg.swingStart;
        for (let i = 0; i < DOT_COUNT; i++) this.dots.push({ x: 0, y: 0, visible: false });
        this.placeBalloon();
    }

    setBounds(left: number, top: number, right: number, bottom: number): void {
        this.left = left;
        this.top = top;
        this.right = right;
        this.bottom = bottom;
    }

    clearEvents(): void {
        this.eventCount = 0;
    }

    pointerDown(x: number, y: number): boolean {
        const e = this.egg;
        if (e.phase !== 'ready') return false;
        transformPolygon(this.eggPoly, e.x, e.y, e.angle, this.polyA);
        const r = polygonAABB(this.polyA, this.rect);
        if (x < r.minX || x > r.maxX || y < r.minY || y > r.maxY) return false;
        this.grabDX = e.x - x;
        this.grabDY = e.y - y;
        this.releaseQueued = false;
        e.phase = 'dragging';
        return true;
    }

    pointerMove(x: number, y: number): void {
        const e = this.egg;
        if (e.phase !== 'dragging') return;
        e.x = x + this.grabDX;
        e.y = y + this.grabDY;
    }

    pointerUp(): void {
        if (this.egg.phase === 'dragging') this.releaseQueued = true;
    }

    setEggPose(x: number, y: number, angleDeg: number): void {
        const e = this.egg;
        if (e.phase !== 'flying') return;
        e.x = x;
        e.y = y;
        e.angle = angleDeg;
    }

    notifyEggContact(kind: ContactKind, serial?: number): void {
        const e = this.egg;
        if (e.phase !== 'flying') return;
        if (serial !== undefined && serial !== e.serial) return;
        if (kind === 'ground') this.pendingGround = true;
        else this.pendingBalloon = true;
    }

    step(dt: number): void {
        dt = dt > MAX_DT ? MAX_DT : dt < 0 ? 0 : dt;
        this.applyContacts();
        this.updateTimers(dt);
        this.updateBalloon(dt);
        this.updateAim();
        this.resolveEgg();
    }

    private emit(type: EventType): GameEvent {
        let ev: GameEvent;
        if (this.eventCount < this.events.length) {
            ev = this.events[this.eventCount];
        } else {
            ev = {
                type, x: 0, y: 0, vx: 0, vy: 0, angularVelocityDeg: 0, serial: 0, name: '', kind: '',
                score: 0, best: 0, isNewBest: false,
            };
            this.events.push(ev);
        }
        this.eventCount++;
        ev.type = type;
        ev.x = 0;
        ev.y = 0;
        ev.vx = 0;
        ev.vy = 0;
        ev.angularVelocityDeg = 0;
        ev.serial = 0;
        ev.name = '';
        ev.kind = '';
        ev.score = 0;
        ev.best = 0;
        ev.isNewBest = false;
        return ev;
    }

    private sfx(name: string): void {
        this.emit('sfx').name = name;
    }

    private applyContacts(): void {
        if (this.pendingBalloon) {
            this.pendingBalloon = false;
            this.sfx('coll');
        }
    }

    private updateTimers(dt: number): void {
        if (this.respawnTimer >= 0) {
            this.respawnTimer -= dt;
            if (this.respawnTimer <= EPS) {
                this.respawnTimer = -1;
                this.spawnEgg();
            }
        }
        if (this.popupTimer >= 0) {
            this.popupTimer -= dt;
            if (this.popupTimer <= EPS) {
                this.popupTimer = -1;
                this.openPopup();
            }
        }
        if (this.missTimer >= 0) {
            this.missTimer -= dt;
            if (this.missTimer <= EPS) {
                this.missTimer = -1;
                this.endGame();
            }
        }
    }

    private endGame(): void {
        this.over = true;
        this.sfx('lose');
        this.emit('gameOver');
        this.popupTimer = POPUP_DELAY;
    }

    private openPopup(): void {
        this.popupOpen = true;
        if (this.score > this.best) {
            this.best = this.score;
            this.isNewBest = true;
        }
        const ev = this.emit('popupOpen');
        ev.score = this.score;
        ev.best = this.best;
        ev.isNewBest = this.isNewBest;
    }

    private spawnEgg(): void {
        const e = this.egg;
        e.serial++;
        e.phase = 'ready';
        e.x = BUNNY_X;
        e.y = BUNNY_Y;
        e.angle = 0;
        e.visible = true;
        this.heldEgg.visible = false;
        this.pendingGround = false;
        this.pendingBalloon = false;
        this.releaseQueued = false;
        const ev = this.emit('eggSpawned');
        ev.x = e.x;
        ev.y = e.y;
        ev.serial = e.serial;
    }

    private removeEgg(): void {
        const e = this.egg;
        e.phase = 'none';
        e.visible = false;
        this.heldEgg.visible = false;
        this.pendingGround = false;
        this.pendingBalloon = false;
        this.releaseQueued = false;
        this.hideDots();
        const ev = this.emit('eggRemoved');
        ev.x = e.x;
        ev.y = e.y;
        ev.serial = e.serial;
    }

    private updateBalloon(dt: number): void {
        const b = this.balloon;
        if (b.y < BALLOON_TOP_Y) this.balloonDir = 1;
        if (b.y > BALLOON_BOTTOM_Y) this.balloonDir = -1;
        b.y += this.balloonDir * BALLOON_SPEED * dt;
        this.swingTime += dt;
        this.placeBalloon();
    }

    private placeBalloon(): void {
        const b = this.balloon;
        const a = b.magnitude * Math.sin((2 * Math.PI * this.swingTime) / BALLOON_SWING_PERIOD);
        b.angle = a;
        rotatePoint(0, BASKET_DROP, a, this.tmp);
        this.basket.x = b.x + this.tmp.x;
        this.basket.y = b.y + this.tmp.y;
        this.basket.angle = a;
        rotatePoint(this.cfg.goalOffsetX, this.cfg.goalOffsetY, a, this.tmp);
        this.goal.x = this.basket.x + this.tmp.x;
        this.goal.y = this.basket.y + this.tmp.y;
    }

    private updateAim(): void {
        const e = this.egg;
        if (e.phase === 'dragging') {
            const dx = e.x - HAND_X;
            const dy = e.y - HAND_Y;
            const d = Math.sqrt(dx * dx + dy * dy);
            this.handAngle = Math.atan2(dy, dx) / DEG;
            this.setShown(d <= SHOW_DIST);
            if (d > AUTO_FIRE_DIST) {
                this.launch(0);
            } else if (this.releaseQueued) {
                this.launch(RELEASE_ANGULAR_VELOCITY);
            } else {
                this.updateDots();
            }
        } else if (e.phase === 'flying' && !e.visible) {
            const dx = e.x - HAND_X;
            const dy = e.y - HAND_Y;
            if (Math.sqrt(dx * dx + dy * dy) <= SHOW_DIST) this.setShown(true);
        }
    }

    private setShown(shown: boolean): void {
        const e = this.egg;
        const h = this.heldEgg;
        e.visible = shown;
        h.visible = !shown;
        if (!shown) {
            rotatePoint(HAND_TIP_X, HAND_TIP_Y, this.handAngle, this.tmp);
            h.x = HAND_X + this.tmp.x;
            h.y = HAND_Y + this.tmp.y;
        }
    }

    private updateDots(): void {
        const e = this.egg;
        const mx = BUNNY_X - e.x;
        const my = BUNNY_Y - e.y;
        this.dotsVisible = true;
        for (let i = 0; i < DOT_COUNT; i++) {
            const t = (i + 1) * DOT_STEP;
            const d = this.dots[i];
            d.x = e.x + t * mx;
            d.y = e.y + t * my + DOT_GRAVITY_TERM * t * t;
            d.visible = d.y <= DOT_HIDE_Y;
        }
    }

    private hideDots(): void {
        this.dotsVisible = false;
        for (let i = 0; i < DOT_COUNT; i++) this.dots[i].visible = false;
    }

    private launch(angularVelocityDeg: number): void {
        const e = this.egg;
        e.phase = 'flying';
        this.releaseQueued = false;
        this.pendingGround = false;
        this.pendingBalloon = false;
        this.hideDots();
        const ev = this.emit('launch');
        ev.x = e.x;
        ev.y = e.y;
        ev.vx = LAUNCH_SCALE * (BUNNY_X - e.x);
        ev.vy = LAUNCH_SCALE * (BUNNY_Y - e.y);
        ev.angularVelocityDeg = angularVelocityDeg;
        ev.serial = e.serial;
        this.sfx('launch');
    }

    private resolveEgg(): void {
        const e = this.egg;
        if (e.phase === 'none') return;
        if (e.phase === 'flying') {
            if (e.visible && this.overlapsGoal()) {
                this.scoreGoal();
                return;
            }
            if (this.pendingGround) {
                this.breakOnGround();
                return;
            }
        }
        if (this.isOutside()) {
            this.removeEgg();
            this.missTimer = MISS_DELAY;
        }
    }

    private overlapsGoal(): boolean {
        const e = this.egg;
        transformPolygon(this.eggPoly, e.x, e.y, e.angle, this.polyA);
        transformPolygon(this.cfg.goalPoly, this.goal.x, this.goal.y, 0, this.polyB);
        return polygonsOverlap(this.polyA, this.polyB);
    }

    private isOutside(): boolean {
        const e = this.egg;
        transformPolygon(this.eggPoly, e.x, e.y, e.angle, this.polyA);
        const r = polygonAABB(this.polyA, this.rect);
        return r.maxX < this.left || r.minX > this.right || r.maxY < this.top || r.minY > this.bottom;
    }

    private scoreGoal(): void {
        const e = this.egg;
        this.sfx('star');
        const fx = this.emit('burst');
        fx.kind = 'star';
        fx.x = e.x;
        fx.y = e.y;
        this.removeEgg();
        this.score += SCORE_PER_GOAL;
        if (this.balloon.magnitude < this.cfg.swingMax) this.balloon.magnitude++;
        this.respawnTimer = RESPAWN_DELAY;
    }

    private breakOnGround(): void {
        const e = this.egg;
        this.sfx('crack');
        const fx = this.emit('burst');
        fx.kind = 'flower';
        fx.x = e.x;
        fx.y = e.y;
        const chick = this.emit('chickSpawn');
        chick.x = e.x;
        chick.y = e.y;
        this.removeEgg();
        this.missTimer = MISS_DELAY;
    }
}
