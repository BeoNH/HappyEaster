import { _decorator, Component } from 'cc';
import { UiButton } from '../core/UiButton';

const { ccclass, property } = _decorator;

@ccclass('GuidePopup')
export class GuidePopup extends Component {
    @property(UiButton)
    btnClose: UiButton | null = null;

    protected onLoad(): void {
        this.btnClose!.onClick = () => this.close();
    }

    open(): void {
        this.node.active = true;
    }

    close(): void {
        this.node.active = false;
    }
}
