import { _decorator, Component, Enum, Node, UIOpacity, UITransform } from 'cc';

const { ccclass, property } = _decorator;

export enum BurstKind {
    Flower,
    Star,
}

interface BurstParams {
    count: number;
    speed: number;
    speedVar: number;
    size: number;
    sizeVar: number;
    grow: number;
    growVar: number;
    accel: number;
    noise: number;
}

const PARAMS: BurstParams[] = [
    { count: 10, speed: 100, speedVar: 10, size: 32, sizeVar: 8, grow: 5, growVar: 2.5, accel: 0, noise: 50 },
    { count: 15, speed: 150, speedVar: 25, size: 32, sizeVar: 0, grow: 0, growVar: 0, accel: -150, noise: 400 },
];

const LIFE = 1;

@ccclass('BurstFx')
export class BurstFx extends Component {
    @property({ type: Enum(BurstKind) })
    kind: BurstKind = BurstKind.Flower;

    private nodes: Node[] = [];
    private opacities: UIOpacity[] = [];
    private transforms: UITransform[] = [];
    private alive: boolean[] = [];
    private px: Float32Array = new Float32Array(0);
    private py: Float32Array = new Float32Array(0);
    private dx: Float32Array = new Float32Array(0);
    private dy: Float32Array = new Float32Array(0);
    private speed: Float32Array = new Float32Array(0);
    private size: Float32Array = new Float32Array(0);
    private grow: Float32Array = new Float32Array(0);
    private age: Float32Array = new Float32Array(0);
    private liveCount = 0;
    private seed = 0;

    protected onLoad(): void {
        const kids = this.node.children;
        const n = kids.length;
        for (let i = 0; i < n; i++) {
            this.nodes.push(kids[i]);
            this.opacities.push(kids[i].getComponent(UIOpacity)!);
            this.transforms.push(kids[i].getComponent(UITransform)!);
            this.alive.push(false);
            kids[i].active = false;
        }
        this.px = new Float32Array(n);
        this.py = new Float32Array(n);
        this.dx = new Float32Array(n);
        this.dy = new Float32Array(n);
        this.speed = new Float32Array(n);
        this.size = new Float32Array(n);
        this.grow = new Float32Array(n);
        this.age = new Float32Array(n);
        this.seed = (0x9e3779b9 + this.kind * 0x85ebca6b) >>> 0;
    }

    private random(): number {
        this.seed = (this.seed + 0x6d2b79f5) >>> 0;
        let t = this.seed;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    private spread(center: number, variance: number): number {
        return center + (this.random() * 2 - 1) * variance;
    }

    emit(x: number, y: number): void {
        const p = PARAMS[this.kind];
        let spawned = 0;
        for (let i = 0; i < this.nodes.length && spawned < p.count; i++) {
            if (this.alive[i]) continue;
            const a = this.random() * Math.PI * 2;
            this.alive[i] = true;
            this.px[i] = x;
            this.py[i] = y;
            this.dx[i] = Math.cos(a);
            this.dy[i] = Math.sin(a);
            this.speed[i] = this.spread(p.speed, p.speedVar);
            this.size[i] = this.spread(p.size, p.sizeVar);
            this.grow[i] = this.spread(p.grow, p.growVar);
            this.age[i] = 0;
            this.nodes[i].active = true;
            this.show(i);
            spawned++;
            this.liveCount++;
        }
    }

    tick(dt: number): void {
        if (this.liveCount === 0) return;
        const p = PARAMS[this.kind];
        for (let i = 0; i < this.nodes.length; i++) {
            if (!this.alive[i]) continue;
            this.age[i] += dt;
            if (this.age[i] >= LIFE) {
                this.alive[i] = false;
                this.nodes[i].active = false;
                this.liveCount--;
                continue;
            }
            let s = this.speed[i] + p.accel * dt + (this.random() * 2 - 1) * p.noise * dt;
            if (s < 0) s = 0;
            this.speed[i] = s;
            this.px[i] += this.dx[i] * s * dt;
            this.py[i] += this.dy[i] * s * dt;
            let z = this.size[i] + this.grow[i] * dt;
            if (z < 0) z = 0;
            this.size[i] = z;
            this.show(i);
        }
    }

    private show(i: number): void {
        this.nodes[i].setPosition(this.px[i], -this.py[i], 0);
        this.transforms[i].setContentSize(this.size[i], this.size[i]);
        this.opacities[i].opacity = Math.round(255 * (1 - this.age[i] / LIFE));
    }
}
