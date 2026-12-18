import { _decorator, Component, Node, UIOpacity } from 'cc';
import { Sfx } from './Sfx';

const { ccclass, property } = _decorator;

const PRESSED_OPACITY = 153;
const FLASH_TIME = 0.1;

@ccclass('UiButton')
export class UiButton extends Component {
    @property
    delay = 0;

    @property
    lockAfterClick = false;

    @property
    immediate = false;

    onClick: (() => void) | null = null;

    private opacity: UIOpacity | null = null;
    private busy = false;

    protected onLoad(): void {
        this.opacity = this.getComponent(UIOpacity);
    }

    protected onEnable(): void {
        this.busy = false;
        this.node.on(Node.EventType.TOUCH_END, this.onTouchEnd, this);
    }

    protected onDisable(): void {
        this.node.off(Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.unscheduleAllCallbacks();
        if (this.opacity) this.opacity.opacity = 255;
    }

    private onTouchEnd(): void {
        if (this.busy) return;
        if (this.lockAfterClick) this.busy = true;
        Sfx.play('click');
        if (this.immediate) {
            this.fire();
            return;
        }
        if (this.opacity) {
            this.opacity.opacity = PRESSED_OPACITY;
            this.scheduleOnce(this.restore, FLASH_TIME);
        }
        if (this.delay > 0) this.scheduleOnce(this.fire, this.delay);
        else this.fire();
    }

    private restore(): void {
        if (this.opacity) this.opacity.opacity = 255;
    }

    private fire(): void {
        if (this.onClick) this.onClick();
    }
}
