import { _decorator, Component, director } from 'cc';
import { UiButton } from '../core/UiButton';

const { ccclass, property } = _decorator;

@ccclass('PausePopup')
export class PausePopup extends Component {
    static userPaused = false;

    @property(UiButton)
    btnResume: UiButton | null = null;

    @property(UiButton)
    btnMenu: UiButton | null = null;

    onMenu: (() => void) | null = null;

    protected onLoad(): void {
        this.btnResume!.immediate = true;
        this.btnMenu!.immediate = true;
        this.btnResume!.onClick = () => this.resume();
        this.btnMenu!.onClick = () => {
            this.resume();
            if (this.onMenu) this.onMenu();
        };
    }

    protected onDestroy(): void {
        if (PausePopup.userPaused) {
            PausePopup.userPaused = false;
            director.resume();
        }
    }

    open(): void {
        if (PausePopup.userPaused) return;
        PausePopup.userPaused = true;
        this.node.active = true;
        director.pause();
    }

    resume(): void {
        if (PausePopup.userPaused) {
            PausePopup.userPaused = false;
            director.resume();
        }
        this.node.active = false;
    }
}
