import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameLogic, nextChickDir } from '../assets/scripts/game/GameLogic';
import type { GameEvent } from '../assets/scripts/game/GameLogic';
import { rotatePoint } from '../assets/scripts/game/Geom';
import { LEVEL } from '../assets/scripts/data/GameConfig';

const DT = 1 / 60;
const BX = 302;
const BY = 411;
const HX = 333;
const HY = 402;
const GROUND_CONTACT_Y = 563;

interface Body {
    x: number;
    y: number;
    vx: number;
    vy: number;
    angle: number;
    av: number;
    serial: number;
}

class Rig {
    g: GameLogic;
    body: Body | null = null;
    log: GameEvent[] = [];
    frames = 0;

    constructor(best = 0) {
        this.g = new GameLogic(best);
        this.g.setBounds(0, 0, 1260, 600);
    }

    frame(dt = DT, integrate = true): void {
        const g = this.g;
        const b = this.body;
        if (integrate && b && g.egg.phase === 'flying' && b.serial === g.egg.serial) {
            b.x += b.vx * dt;
            b.y += b.vy * dt + 0.5 * 500 * dt * dt;
            b.vy += 500 * dt;
            b.angle += b.av * dt;
            g.setEggPose(b.x, b.y, b.angle);
            if (b.y >= GROUND_CONTACT_Y) g.notifyEggContact('ground', b.serial);
        }
        g.step(dt);
        this.frames++;
        for (let i = 0; i < g.eventCount; i++) {
            const ev = g.events[i];
            this.log.push({ ...ev });
            if (ev.type === 'launch') {
                this.body = { x: ev.x, y: ev.y, vx: ev.vx, vy: ev.vy, angle: g.egg.angle, av: ev.angularVelocityDeg, serial: ev.serial };
            } else if (ev.type === 'eggRemoved') {
                this.body = null;
            }
        }
        g.clearEvents();
    }

    run(seconds: number): void {
        const n = Math.round(seconds / DT);
        for (let i = 0; i < n; i++) this.frame();
    }

    runUntil(cond: () => boolean, maxFrames = 1200): boolean {
        for (let i = 0; i < maxFrames; i++) {
            if (cond()) return true;
            this.frame();
        }
        return cond();
    }

    count(type: string, name?: string): number {
        return this.log.filter((e) => e.type === type && (name === undefined || e.name === name || e.kind === name)).length;
    }

    pullTo(x: number, y: number): void {
        assert.equal(this.g.pointerDown(this.g.egg.x, this.g.egg.y), true);
        this.g.pointerMove(x, y);
        this.frame();
    }

    release(): void {
        this.g.pointerUp();
        this.frame();
    }

    tap(): void {
        assert.equal(this.g.pointerDown(this.g.egg.x, this.g.egg.y), true);
        this.g.pointerUp();
        this.frame();
    }

    fallAndLose(): void {
        this.tap();
        assert.ok(this.runUntil(() => this.g.over, 600));
    }

    goalCenter(): { x: number; y: number } {
        const poly = this.g.cfg.goalPoly;
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < poly.length; i += 2) {
            sx += poly[i];
            sy += poly[i + 1];
        }
        const n = poly.length / 2;
        return { x: this.g.goal.x + sx / n, y: this.g.goal.y + sy / n };
    }

    scoreByTeleport(): void {
        const before = this.g.score;
        this.tap();
        assert.equal(this.g.egg.phase, 'flying');
        const c = this.goalCenter();
        this.g.setEggPose(c.x, c.y, 0);
        this.frame(DT, false);
        assert.equal(this.g.score, before + 10);
        assert.ok(this.runUntil(() => this.g.egg.phase === 'ready', 60));
    }
}

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

test('launch velocity and dots follow the spec formulas', () => {
    const r = new Rig();
    r.pullTo(202, 461);
    const g = r.g;
    assert.equal(g.egg.phase, 'dragging');
    assert.equal(g.dotsVisible, true);
    assert.equal(g.dots.length, 27);
    for (let i = 0; i < 27; i++) {
        const t = (i + 1) / 3;
        near(g.dots[i].x, 202 + t * 100);
        near(g.dots[i].y, 461 + t * -50 + 5 * t * t);
        assert.equal(g.dots[i].visible, true);
    }
    r.release();
    const launch = r.log.find((e) => e.type === 'launch')!;
    near(launch.vx, 7.1 * 100);
    near(launch.vy, 7.1 * -50);
    near(launch.angularVelocityDeg, -360);
    assert.equal(g.dotsVisible, false);
    assert.ok(g.dots.every((d) => !d.visible));
    assert.equal(r.count('sfx', 'launch'), 1);
});

test('dots match the real trajectory of the fake integrator', () => {
    const r = new Rig();
    r.pullTo(202, 461);
    const dots = r.g.dots.map((d) => ({ x: d.x, y: d.y }));
    r.release();
    const b = r.body!;
    const x0 = b.x;
    const y0 = b.y;
    const vx = b.vx;
    const vy = b.vy;
    for (let i = 0; i < 27; i++) {
        const t = (i + 1) / 3;
        const tau = t / 7.1;
        const rx = x0 + vx * tau;
        const ry = y0 + vy * tau + 250 * tau * tau;
        assert.ok(Math.abs(dots[i].x - rx) < 1e-6);
        assert.ok(Math.abs(dots[i].y - ry) <= 0.05 * t * t + 1e-6);
    }
    for (let i = 0; i < 30; i++) r.frame();
    const tau = 30 * DT;
    near(r.body!.x, x0 + vx * tau, 1e-6);
    near(r.body!.y, y0 + vy * tau + 250 * tau * tau, 1e-6);
});

test('dots with y > 820 are hidden', () => {
    const r = new Rig();
    r.pullTo(333, 112);
    const g = r.g;
    let hidden = 0;
    for (const d of g.dots) {
        assert.equal(d.visible, d.y <= 820);
        if (!d.visible) hidden++;
    }
    assert.ok(hidden > 0 && hidden < 27);
});

test('show threshold at 82 and held egg at the hand tip', () => {
    const r = new Rig();
    r.pullTo(HX - 82, HY);
    assert.equal(r.g.egg.visible, true);
    assert.equal(r.g.heldEgg.visible, false);
    r.g.pointerMove(HX - 82.5, HY);
    r.frame();
    assert.equal(r.g.egg.visible, false);
    assert.equal(r.g.heldEgg.visible, true);
    near(r.g.handAngle, 180);
    const tip = { x: 0, y: 0 };
    rotatePoint(80.2, 6.0, r.g.handAngle, tip);
    near(r.g.heldEgg.x, HX + tip.x);
    near(r.g.heldEgg.y, HY + tip.y);
    r.g.pointerMove(HX - 60, HY);
    r.frame();
    assert.equal(r.g.egg.visible, true);
    assert.equal(r.g.heldEgg.visible, false);
});

test('auto fire only above 300 with zero angular velocity', () => {
    const r = new Rig();
    r.pullTo(HX - 300, HY);
    assert.equal(r.g.egg.phase, 'dragging');
    assert.equal(r.count('launch'), 0);
    r.g.pointerMove(HX - 300.5, HY);
    r.frame();
    assert.equal(r.g.egg.phase, 'flying');
    const launch = r.log.find((e) => e.type === 'launch')!;
    assert.equal(launch.angularVelocityDeg, 0);
    near(launch.vx, 7.1 * (BX - (HX - 300.5)));
    near(launch.vy, 7.1 * (BY - HY));
    assert.equal(r.g.egg.visible, false);
    assert.equal(r.g.heldEgg.visible, true);
});

test('release launches with angular velocity -360 and the egg is hidden until it comes back', () => {
    const r = new Rig();
    r.pullTo(133, 402);
    assert.equal(r.g.egg.visible, false);
    r.release();
    assert.equal(r.log.find((e) => e.type === 'launch')!.angularVelocityDeg, -360);
    assert.equal(r.g.egg.phase, 'flying');
    assert.equal(r.g.egg.visible, false);
    assert.equal(r.g.heldEgg.visible, true);
    assert.ok(r.runUntil(() => r.g.egg.visible, 60));
    assert.equal(r.g.heldEgg.visible, false);
    const serial = r.g.egg.serial;
    for (let i = 0; i < 20 && r.g.egg.serial === serial && r.g.egg.phase === 'flying'; i++) {
        assert.equal(r.g.egg.visible, true);
        assert.equal(r.g.heldEgg.visible, false);
        r.frame();
    }
});

test('release inside show distance keeps the egg visible', () => {
    const r = new Rig();
    r.pullTo(HX - 50, HY);
    r.release();
    assert.equal(r.g.egg.visible, true);
    assert.equal(r.g.heldEgg.visible, false);
});

test('hidden egg cannot score', () => {
    const r = new Rig();
    r.pullTo(133, 402);
    r.release();
    assert.equal(r.g.egg.visible, false);
    const c = r.goalCenter();
    r.g.setEggPose(c.x, c.y, 0);
    r.frame(DT, false);
    assert.equal(r.g.score, 0);
    assert.equal(r.g.egg.phase, 'flying');
});

test('pointerDown only grabs the egg', () => {
    const r = new Rig();
    assert.equal(r.g.pointerDown(600, 100), false);
    assert.equal(r.g.pointerDown(BX, BY), true);
    assert.equal(r.g.pointerDown(BX, BY), false);
    r.g.pointerMove(BX - 20, BY + 10);
    near(r.g.egg.x, BX - 20);
    near(r.g.egg.y, BY + 10);
});

test('grab offset is preserved while dragging', () => {
    const r = new Rig();
    assert.equal(r.g.pointerDown(BX + 10, BY - 5), true);
    r.g.pointerMove(BX + 30, BY + 15);
    near(r.g.egg.x, BX + 20);
    near(r.g.egg.y, BY + 20);
});

test('light tap falls straight down and ends the game after 0.5 s', () => {
    const r = new Rig();
    r.tap();
    const launch = r.log.find((e) => e.type === 'launch')!;
    near(launch.vx, 0);
    near(launch.vy, 0);
    assert.ok(r.runUntil(() => r.count('eggRemoved') === 1, 300));
    assert.equal(r.count('sfx', 'crack'), 1);
    assert.equal(r.count('burst', 'flower'), 1);
    assert.equal(r.count('chickSpawn'), 1);
    assert.equal(r.g.over, false);
    assert.equal(r.g.egg.phase, 'none');
    const removedAt = r.frames;
    for (let i = 0; i < 29; i++) r.frame();
    assert.equal(r.g.over, false);
    for (let i = 0; i < 3; i++) r.frame();
    assert.equal(r.g.over, true);
    assert.equal(r.count('gameOver'), 1);
    assert.equal(r.count('sfx', 'lose'), 1);
    assert.equal(r.g.egg.phase, 'none');
    assert.equal(r.count('eggSpawned'), 0);
    assert.ok(r.frames - removedAt <= 33);
});

function findHit(): { px: number; py: number; delay: number } | null {
    for (const delay of [0, 60, 120, 180, 240, 300]) {
        for (let px = 40; px <= 290; px += 5) {
            for (let py = -250; py <= 250; py += 5) {
                const ex = BX - px;
                const ey = BY + py;
                if (Math.hypot(ex - HX, ey - HY) > 295) continue;
                const r = new Rig();
                for (let i = 0; i < delay; i++) r.frame();
                if (!r.g.pointerDown(BX, BY)) continue;
                r.g.pointerMove(ex, ey);
                r.frame();
                r.release();
                for (let i = 0; i < 240 && r.g.egg.phase === 'flying'; i++) r.frame();
                if (r.g.score === 10) return { px, py, delay };
            }
        }
    }
    return null;
}

test('a pull can score a hit', () => {
    const hit = findHit();
    assert.ok(hit, 'no scoring pull found');
    const r = new Rig();
    for (let i = 0; i < hit!.delay; i++) r.frame();
    r.pullTo(BX - hit!.px, BY + hit!.py);
    r.release();
    assert.ok(r.runUntil(() => r.g.score === 10, 240));
    assert.equal(r.count('sfx', 'star'), 1);
    assert.equal(r.count('burst', 'star'), 1);
});

test('score increments and magnitude grows to the cap (cap 10)', () => {
    const r = new Rig();
    assert.equal(r.g.balloon.magnitude, 5);
    const seen: number[] = [];
    for (let i = 0; i < 8; i++) {
        r.scoreByTeleport();
        seen.push(r.g.balloon.magnitude);
    }
    assert.deepEqual(seen, [6, 7, 8, 9, 10, 10, 10, 10]);
    assert.equal(r.g.score, 80);
});

test('respawn 0.5 s after a goal at the bunny', () => {
    const r = new Rig();
    r.scoreByTeleport();
    const r2 = new Rig();
    r2.tap();
    const c = r2.goalCenter();
    r2.g.setEggPose(c.x, c.y, 0);
    r2.frame(DT, false);
    assert.equal(r2.g.egg.phase, 'none');
    assert.equal(r2.count('eggRemoved'), 1);
    for (let i = 0; i < 29; i++) r2.frame();
    assert.equal(r2.g.egg.phase, 'none');
    for (let i = 0; i < 3; i++) r2.frame();
    assert.equal(r2.g.egg.phase, 'ready');
    assert.equal(r2.g.egg.visible, true);
    assert.equal(r2.g.egg.x, BX);
    assert.equal(r2.g.egg.y, BY);
    assert.equal(r2.count('eggSpawned'), 1);
    assert.equal(r2.g.over, false);
});

test('respawn with dt 1/30 happens after 15 steps', () => {
    const r = new Rig();
    r.tap();
    const c = r.goalCenter();
    r.g.setEggPose(c.x, c.y, 0);
    r.frame(1 / 30, false);
    for (let i = 0; i < 14; i++) r.frame(1 / 30, false);
    assert.equal(r.g.egg.phase, 'none');
    r.frame(1 / 30, false);
    assert.equal(r.g.egg.phase, 'ready');
});

test('dt is clamped to 1/30', () => {
    const r = new Rig();
    const y0 = r.g.balloon.y;
    r.g.step(5);
    near(Math.abs(r.g.balloon.y - y0), 60 / 30);
    r.g.step(-1);
    near(Math.abs(r.g.balloon.y - y0), 60 / 30);
});

test('miss through the right edge and the top edge', () => {
    for (const [px, py] of [[1260 + 500, 300], [600, -1000], [-500, 300], [600, 5000]]) {
        const r = new Rig();
        r.tap();
        r.g.setEggPose(px, py, 0);
        r.frame(DT, false);
        assert.equal(r.g.egg.phase, 'none');
        assert.equal(r.count('eggRemoved'), 1);
        assert.equal(r.count('sfx', 'crack'), 0);
        assert.equal(r.count('chickSpawn'), 0);
        assert.equal(r.g.over, false);
        r.run(0.6);
        assert.equal(r.g.over, true);
        assert.equal(r.g.egg.phase, 'none');
    }
});

test('out-of-bounds applies while dragging', () => {
    const r = new Rig();
    r.g.setBounds(250, 0, 1260, 600);
    r.pullTo(100, 411);
    assert.equal(r.g.egg.phase, 'none');
    assert.equal(r.count('eggRemoved'), 1);
    r.g.pointerUp();
    r.frame();
    assert.equal(r.count('launch'), 0);
    r.run(0.6);
    assert.equal(r.g.over, true);
});

test('first miss ends the game, popup after 1.5 s, best untouched when lower', () => {
    const r = new Rig(3);
    r.fallAndLose();
    assert.equal(r.g.over, true);
    assert.equal(r.g.egg.phase, 'none');
    assert.equal(r.count('gameOver'), 1);
    assert.equal(r.count('sfx', 'lose'), 1);
    assert.equal(r.count('eggSpawned'), 0);
    assert.equal(r.g.popupOpen, false);
    for (let i = 0; i < 89; i++) r.frame();
    assert.equal(r.g.popupOpen, false);
    for (let i = 0; i < 3; i++) r.frame();
    assert.equal(r.g.popupOpen, true);
    const pop = r.log.find((e) => e.type === 'popupOpen')!;
    assert.equal(pop.score, 0);
    assert.equal(pop.best, 3);
    assert.equal(pop.isNewBest, false);
    assert.equal(r.g.best, 3);
    assert.equal(r.g.pointerDown(BX, BY), false);
    r.run(2);
    assert.equal(r.count('popupOpen'), 1);
    assert.equal(r.g.egg.phase, 'none');
});

test('new best is recorded when the popup opens', () => {
    const r = new Rig(1);
    r.scoreByTeleport();
    r.scoreByTeleport();
    r.fallAndLose();
    assert.equal(r.g.over, true);
    assert.equal(r.g.best, 1);
    r.run(1.6);
    assert.equal(r.g.popupOpen, true);
    assert.equal(r.g.best, 20);
    assert.equal(r.g.isNewBest, true);
    const pop = r.log.find((e) => e.type === 'popupOpen')!;
    assert.equal(pop.score, 20);
    assert.equal(pop.best, 20);
    assert.equal(pop.isNewBest, true);
});

test('goal and ground in the same step resolve once as a goal', () => {
    const r = new Rig();
    r.tap();
    const serial = r.g.egg.serial;
    const c = r.goalCenter();
    r.g.setEggPose(c.x, c.y, 0);
    r.g.notifyEggContact('ground', serial);
    r.frame(DT, false);
    assert.equal(r.g.score, 10);
    assert.equal(r.count('eggRemoved'), 1);
    assert.equal(r.count('sfx', 'star'), 1);
    assert.equal(r.count('sfx', 'crack'), 0);
    r.run(1.2);
    assert.equal(r.g.over, false);
    assert.equal(r.count('eggRemoved'), 1);
});

test('ground and out-of-bounds in the same step resolve once as ground', () => {
    const r = new Rig();
    r.tap();
    r.g.setEggPose(2000, 300, 0);
    r.g.notifyEggContact('ground');
    r.frame(DT, false);
    assert.equal(r.count('eggRemoved'), 1);
    assert.equal(r.count('sfx', 'crack'), 1);
    r.run(0.6);
    assert.equal(r.g.over, true);
});

test('stale contacts never touch a newer egg', () => {
    const r = new Rig();
    r.tap();
    const oldSerial = r.g.egg.serial;
    const c = r.goalCenter();
    r.g.setEggPose(c.x, c.y, 0);
    r.g.notifyEggContact('ground', oldSerial);
    r.g.notifyEggContact('balloon', oldSerial);
    r.frame(DT, false);
    assert.equal(r.g.score, 10);
    r.g.notifyEggContact('ground', oldSerial);
    assert.ok(r.runUntil(() => r.g.egg.phase === 'ready', 60));
    r.g.notifyEggContact('ground', oldSerial);
    r.tap();
    assert.equal(r.g.egg.phase, 'flying');
    assert.notEqual(r.g.egg.serial, oldSerial);
    r.g.notifyEggContact('ground', oldSerial);
    r.g.setEggPose(BX, 300, 0);
    r.frame(DT, false);
    assert.equal(r.g.egg.phase, 'flying');
    assert.equal(r.count('sfx', 'crack'), 0);
    r.g.notifyEggContact('ground', r.g.egg.serial);
    r.frame(DT, false);
    assert.equal(r.g.egg.phase, 'none');
    assert.equal(r.count('sfx', 'crack'), 1);
});

test('contact flagged on the removal step does not carry over', () => {
    const r = new Rig();
    r.tap();
    const c = r.goalCenter();
    r.g.setEggPose(c.x, c.y, 0);
    r.g.notifyEggContact('ground');
    r.frame(DT, false);
    assert.ok(r.runUntil(() => r.g.egg.phase === 'ready', 60));
    r.tap();
    r.g.setEggPose(BX, 300, 0);
    for (let i = 0; i < 5; i++) r.frame(DT, false);
    assert.equal(r.g.egg.phase, 'flying');
});

test('balloon contact plays coll once per notification', () => {
    const r = new Rig();
    r.tap();
    r.g.setEggPose(BX, 300, 0);
    r.g.notifyEggContact('balloon');
    r.frame(DT, false);
    r.frame(DT, false);
    assert.equal(r.count('sfx', 'coll'), 1);
    assert.equal(r.g.egg.phase, 'flying');
});

test('balloon stays in range, reverses at the limits and swings by the formula', () => {
    {
        const r = new Rig();
        const g = r.g;
        let minY = Infinity;
        let maxY = -Infinity;
        let flips = 0;
        let lastSign = 0;
        let prev = g.balloon.y;
        let reached = false;
        for (let i = 1; i <= 3000; i++) {
            r.frame(DT, false);
            const y = g.balloon.y;
            if (!reached && y <= 100) reached = true;
            if (reached) {
                assert.ok(y >= -140 - 1.0001 && y <= 100 + 1.0001, `y=${y}`);
                minY = Math.min(minY, y);
                maxY = Math.max(maxY, y);
            }
            const sign = Math.sign(y - prev);
            if (sign !== 0 && lastSign !== 0 && sign !== lastSign) flips++;
            if (sign !== 0) lastSign = sign;
            prev = y;
            const a = g.balloon.magnitude * Math.sin((2 * Math.PI * (i * DT)) / 3);
            near(g.balloon.angle, a, 1e-9);
            near(g.basket.angle, a, 1e-9);
            const p = { x: 0, y: 0 };
            rotatePoint(0, 447.3, a, p);
            near(g.basket.x, g.balloon.x + p.x, 1e-9);
            near(g.basket.y, g.balloon.y + p.y, 1e-9);
            const o = { x: 0, y: 0 };
            rotatePoint(LEVEL.goalOffsetX, LEVEL.goalOffsetY, a, o);
            near(g.goal.x, g.basket.x + o.x, 1e-9);
            near(g.goal.y, g.basket.y + o.y, 1e-9);
        }
        assert.ok(minY < -139 && minY >= -141.0001, `minY=${minY}`);
        assert.ok(maxY > 99 && maxY <= 101.0001, `maxY=${maxY}`);
        assert.ok(flips >= 5, `flips=${flips}`);
        assert.equal(g.balloon.x, 1000);
    }
});

test('balloon starts at y=120 moving up', () => {
    const r = new Rig();
    assert.equal(r.g.balloon.y, 120);
    r.frame(DT, false);
    assert.ok(r.g.balloon.y < 120);
});

test('chick direction rule', () => {
    assert.equal(nextChickDir(359.9, -1), 1);
    assert.equal(nextChickDir(100, 1), 1);
    assert.equal(nextChickDir(360, -1), -1);
    assert.equal(nextChickDir(500, 1), 1);
    assert.equal(nextChickDir(500, -1), -1);
    assert.equal(nextChickDir(900, 1), 1);
    assert.equal(nextChickDir(900.1, 1), -1);
    assert.equal(nextChickDir(1200, -1), -1);
});

test('idle steps emit no events and reuse event objects', () => {
    const r = new Rig();
    r.g.step(DT);
    assert.equal(r.g.eventCount, 0);
    r.tap();
    const first = r.g.events[0];
    r.run(0.1);
    r.g.clearEvents();
    assert.equal(r.g.eventCount, 0);
    assert.ok(first === r.g.events[0]);
});
