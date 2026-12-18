import { _decorator, Component, instantiate, Label, Node, ScrollView, UITransform } from 'cc';
import { NetworkManager } from '../core/NetworkManager';
import { Save } from '../core/Save';
import { UiButton } from '../core/UiButton';

const { ccclass, property } = _decorator;

@ccclass('ListPopup')
export class ListPopup extends Component {
    @property(Label)
    titleLabel: Label | null = null;

    @property(Node)
    content: Node | null = null;

    @property(Node)
    rowTemplate: Node | null = null;

    @property(Label)
    statusLabel: Label | null = null;

    @property(UiButton)
    btnClose: UiButton | null = null;

    private seq = 0;

    protected get path(): string {
        return '';
    }

    protected get title(): string {
        return '';
    }

    protected onData(_res: any): void {}

    protected fillRow(_row: Node, _d: any, _i: number): void {}

    protected reset(): void {}

    protected onLoad(): void {
        this.btnClose!.onClick = () => this.close();
        this.rowTemplate!.active = false;
        if (this.titleLabel && this.title) this.titleLabel.string = this.title;
    }

    protected onDestroy(): void {
        this.seq++;
    }

    open(): void {
        this.node.active = true;
        const seq = ++this.seq;
        this.reset();
        this.fill([]);
        if (!Save.userName) {
            this.setStatus('OFFLINE');
            return;
        }
        this.setStatus('LOADING...');
        NetworkManager.instance.httpPost(this.path, { username: Save.userName }).then((res: any) => {
            if (seq !== this.seq || !this.isValid) return;
            this.onData(res);
        });
    }

    close(): void {
        this.seq++;
        this.node.active = false;
    }

    protected showItems(items: any): void {
        const list = Array.isArray(items) ? items : [];
        this.fill(list);
        this.setStatus(list.length ? '' : 'NO DATA');
    }

    protected setStatus(text: string): void {
        if (!this.statusLabel) return;
        this.statusLabel.string = text;
        this.statusLabel.node.active = text !== '';
    }

    protected static txt(v: any): string {
        return v === undefined || v === null || v === '' ? '-' : String(v);
    }

    protected static setText(row: Node, childName: string, text: string): void {
        const child = row.getChildByName(childName);
        const label = child ? child.getComponent(Label) : null;
        if (label) label.string = text;
    }

    private fill(items: any[]): void {
        const content = this.content!;
        content.removeAllChildren();
        const rowH = this.rowTemplate!.getComponent(UITransform)!.height;
        for (let i = 0; i < items.length; i++) {
            const row = instantiate(this.rowTemplate!);
            row.active = true;
            content.addChild(row);
            row.setPosition(0, -(i + 0.5) * rowH, 0);
            this.fillRow(row, items[i], i);
        }
        content.getComponent(UITransform)!.height = items.length * rowH;
        const scroll = this.node.getComponentInChildren(ScrollView);
        if (scroll) scroll.scrollToTop(0);
    }
}
