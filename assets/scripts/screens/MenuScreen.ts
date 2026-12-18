import { _decorator, Component, Label, Node } from 'cc';
import { Save } from '../core/Save';
import { UiButton } from '../core/UiButton';
import type { GameApp } from '../core/GameApp';
import { GuidePopup } from './GuidePopup';
import { HistoryPopup } from './HistoryPopup';
import { RankPopup } from './RankPopup';

const { ccclass, property } = _decorator;

const BOB_RANGE = 20;
const BOB_PERIOD = 2;
const PULSE_BASE = 214.5;
const PULSE_RANGE = 8;

@ccclass('MenuScreen')
export class MenuScreen extends Component {
    @property(Node)
    parachutNode: Node | null = null;

    @property(Node)
    balloonBunnyNode: Node | null = null;

    @property(Node)
    basketNode: Node | null = null;

    @property(UiButton)
    btnPlay: UiButton | null = null;

    @property(Label)
    bestLabel: Label | null = null;

    @property(UiButton)
    btnRank: UiButton | null = null;

    @property(UiButton)
    btnHistory: UiButton | null = null;

    @property(UiButton)
    btnGuide: UiButton | null = null;

    @property(RankPopup)
    rankPopup: RankPopup | null = null;

    @property(HistoryPopup)
    historyPopup: HistoryPopup | null = null;

    @property(GuidePopup)
    guidePopup: GuidePopup | null = null;

    private app: GameApp | null = null;
    private time = 0;
    private bobNodes: Node[] = [];
    private bobY: number[] = [];
    private bobX: number[] = [];

    setup(app: GameApp): void {
        this.app = app;
    }

    protected onLoad(): void {
        const nodes = [this.parachutNode!, this.balloonBunnyNode!, this.basketNode!];
        for (let i = 0; i < nodes.length; i++) {
            this.bobNodes.push(nodes[i]);
            this.bobX.push(nodes[i].position.x);
            this.bobY.push(nodes[i].position.y);
        }
        this.refreshBest();
        this.rankPopup!.node.active = false;
        this.historyPopup!.node.active = false;
        this.guidePopup!.node.active = false;
        this.btnPlay!.onClick = () => this.app!.startGame();
        this.btnRank!.onClick = () => this.rankPopup!.open();
        this.btnHistory!.onClick = () => this.historyPopup!.open();
        this.btnGuide!.onClick = () => this.guidePopup!.open();
    }

    refreshBest(): void {
        if (this.bestLabel && this.bestLabel.isValid) this.bestLabel.string = 'Best: ' + Save.best;
    }

    protected update(dt: number): void {
        this.time += dt;
        const bob = BOB_RANGE * Math.sin((2 * Math.PI * this.time) / BOB_PERIOD);
        for (let i = 0; i < this.bobNodes.length; i++) this.bobNodes[i].setPosition(this.bobX[i], this.bobY[i] - bob, 0);
        const scale = (PULSE_BASE + PULSE_RANGE * Math.sin(2 * Math.PI * this.time)) / PULSE_BASE;
        this.btnPlay!.node.setScale(scale, scale, 1);
    }
}
