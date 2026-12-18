import { _decorator, Color, Component, Enum, Graphics, Sprite, UITransform, view } from 'cc';
import { DESIGN_H, DESIGN_W } from '../data/GameConfig';

const { ccclass, property } = _decorator;

const STRIP_TOP = 560;

export interface ViewRect {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export function readView(out: ViewRect): ViewRect {
    const size = view.getVisibleSize();
    const w = size.width > DESIGN_W ? size.width : DESIGN_W;
    const h = size.height > DESIGN_H ? size.height : DESIGN_H;
    out.left = (DESIGN_W - w) / 2;
    out.right = (DESIGN_W + w) / 2;
    out.top = (DESIGN_H - h) / 2;
    out.bottom = (DESIGN_H + h) / 2;
    return out;
}

export enum FitKind {
    Anchor,
    Cover,
    Strip,
    Fill,
}

export enum FitHorizontal {
    None,
    Left,
    Right,
}

export enum FitVertical {
    None,
    Top,
}

@ccclass('ViewFit')
export class ViewFit extends Component {
    @property({ type: Enum(FitKind) })
    kind: FitKind = FitKind.Anchor;

    @property({ type: Enum(FitHorizontal) })
    horizontal: FitHorizontal = FitHorizontal.None;

    @property({ type: Enum(FitVertical) })
    vertical: FitVertical = FitVertical.None;

    @property
    offsetX = 0;

    @property
    offsetY = 0;

    @property
    fillTop = 639;

    @property(Color)
    fillColor: Color = new Color(82, 155, 49, 255);

    private rect: ViewRect = { left: 0, top: 0, right: DESIGN_W, bottom: DESIGN_H };
    private graphics: Graphics | null = null;
    private transform: UITransform | null = null;

    protected onLoad(): void {
        this.graphics = this.getComponent(Graphics);
        this.transform = this.getComponent(UITransform);
    }

    protected onEnable(): void {
        view.on('canvas-resize', this.refresh, this);
        this.refresh();
    }

    protected onDisable(): void {
        view.off('canvas-resize', this.refresh, this);
    }

    refresh(): void {
        const r = readView(this.rect);
        const node = this.node;
        switch (this.kind) {
            case FitKind.Anchor: {
                const p = node.position;
                let x = p.x;
                let y = p.y;
                if (this.horizontal === FitHorizontal.Left) x = r.left + this.offsetX;
                else if (this.horizontal === FitHorizontal.Right) x = r.right - this.offsetX;
                if (this.vertical === FitVertical.Top) y = -(r.top + this.offsetY);
                node.setPosition(x, y, 0);
                break;
            }
            case FitKind.Cover: {
                const sx = (r.right - r.left) / DESIGN_W;
                const sy = (r.bottom - r.top) / DESIGN_H;
                const s = sx > sy ? sx : sy;
                node.setScale(s, s, 1);
                break;
            }
            case FitKind.Strip: {
                if (!this.transform) break;
                const frame = this.getComponent(Sprite)?.spriteFrame;
                const h = frame ? frame.rect.height : this.transform.height;
                this.transform.setContentSize(r.right - r.left + 2, h);
                node.setPosition(node.position.x, -(STRIP_TOP + h / 2), 0);
                break;
            }
            case FitKind.Fill: {
                const g = this.graphics;
                if (!g) break;
                g.clear();
                if (r.bottom > this.fillTop) {
                    g.fillColor = this.fillColor;
                    g.rect(r.left - 2, -r.bottom - 2, r.right - r.left + 4, r.bottom - this.fillTop + 2);
                    g.fill();
                }
                break;
            }
        }
    }
}
