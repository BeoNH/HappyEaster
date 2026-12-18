import { _decorator, Component, instantiate, Node, Prefab, ResolutionPolicy, screen, view } from 'cc';
import { NetworkManager, urlParam } from './NetworkManager';
import { Res } from './Res';
import { Save } from './Save';
import { Sfx } from './Sfx';
import { DESIGN_H, DESIGN_W } from '../data/GameConfig';
import { configurePhysics, GameScreen } from '../screens/GameScreen';
import { MenuScreen } from '../screens/MenuScreen';

const { ccclass, property } = _decorator;

@ccclass('GameApp')
export class GameApp extends Component {
    @property(Prefab)
    menuPrefab: Prefab | null = null;

    @property(Prefab)
    gamePrefab: Prefab | null = null;

    private current: Node | null = null;

    protected onLoad(): void {
        configurePhysics();
        Sfx.attach(this.node);
        Save.load();
        void this.login();
    }

    private async login(): Promise<void> {
        const net = NetworkManager.instance;
        const token = urlParam('token');
        if (!token) return;
        const login = await net.httpPost('/login', { token });
        if (login && login.username) Save.userName = String(login.username);
        if (!Save.userName) return;
        Save.load();
        this.refreshMenuBest();
        const res = await net.httpPost('/getHighestScore', { username: Save.userName });
        if (!res) return;
        const n = Number(res.yourInfo?.numScore);
        if (Number.isFinite(n)) {
            Save.setBest(n);
            this.refreshMenuBest();
        }
    }

    private refreshMenuBest(): void {
        if (!this.isValid || !this.current) return;
        const menu = this.current.getComponent(MenuScreen);
        if (menu) menu.refreshBest();
    }

    protected onEnable(): void {
        view.on('canvas-resize', this.fitView, this);
        this.fitView();
    }

    protected onDisable(): void {
        view.off('canvas-resize', this.fitView, this);
    }

    private fitView(): void {
        const size = screen.windowSize;
        const wide = size.width * DESIGN_H >= size.height * DESIGN_W;
        const policy = wide ? ResolutionPolicy.FIXED_HEIGHT : ResolutionPolicy.FIXED_WIDTH;
        view.setDesignResolutionSize(DESIGN_W, DESIGN_H, policy);
    }

    protected start(): void {
        Promise.all([Res.preload(), Sfx.preload()]).then(
            () => {
                if (this.isValid) this.showMenu();
            },
            (err) => console.error('GameApp: preload failed', err),
        );
    }

    protected onDestroy(): void {
        this.clear();
    }

    showMenu(): void {
        const node = instantiate(this.menuPrefab!);
        node.getComponent(MenuScreen)!.setup(this);
        this.mount(node);
    }

    startGame(): void {
        const node = instantiate(this.gamePrefab!);
        node.getComponent(GameScreen)!.setup(this);
        this.mount(node);
    }

    private mount(node: Node): void {
        this.clear();
        node.setPosition(-DESIGN_W / 2, DESIGN_H / 2, 0);
        this.node.parent!.addChild(node);
        this.current = node;
    }

    private clear(): void {
        if (!this.current) return;
        this.current.active = false;
        this.current.destroy();
        this.current = null;
    }
}
