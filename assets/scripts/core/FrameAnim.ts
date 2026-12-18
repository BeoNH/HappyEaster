import { _decorator, Component, Sprite, SpriteFrame } from 'cc';
import { Res } from './Res';

const { ccclass, property } = _decorator;

@ccclass('FrameAnim')
export class FrameAnim extends Component {
    @property
    folder = '';

    @property
    count = 1;

    @property
    fps = 24;

    private sprite: Sprite | null = null;
    private frames: (SpriteFrame | null)[] = [];
    private time = 0;
    private index = -1;

    protected onLoad(): void {
        this.sprite = this.getComponent(Sprite);
        for (let i = 0; i < this.count; i++) {
            const n = i < 10 ? '0' + i : '' + i;
            this.frames.push(Res.frame(this.folder + '/' + this.folder + '_' + n));
        }
        this.show(0);
    }

    protected update(dt: number): void {
        if (this.count < 2 || this.fps <= 0) return;
        this.time += dt;
        const period = this.count / this.fps;
        if (this.time >= period) this.time %= period;
        this.show(Math.floor(this.time * this.fps));
    }

    private show(i: number): void {
        if (i >= this.count) i = this.count - 1;
        if (i === this.index || !this.sprite) return;
        this.index = i;
        this.sprite.spriteFrame = this.frames[i];
    }
}
