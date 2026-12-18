import { _decorator, Node } from 'cc';
import { Save } from '../core/Save';
import { ListPopup } from './ListPopup';

const { ccclass, property } = _decorator;

const NAME_MAX = 15;
const cut = (s: string) => (s.length > NAME_MAX ? s.slice(0, NAME_MAX) + '...' : s);

@ccclass('RankPopup')
export class RankPopup extends ListPopup {
    @property(Node)
    myRow: Node | null = null;

    protected get path(): string {
        return '/getRankList';
    }

    protected get title(): string {
        return 'RANKING';
    }

    protected reset(): void {
        if (this.myRow) this.myRow.active = false;
    }

    protected onData(res: any): void {
        this.showItems(res?.board);
        const y = res?.yourInfo;
        if (!this.myRow) return;
        this.myRow.active = !!y;
        if (y) this.writeRow(this.myRow, y, ListPopup.txt(y.rank));
    }

    protected fillRow(row: Node, d: any, i: number): void {
        this.writeRow(row, d, String(i + 1));
    }

    private writeRow(row: Node, d: any, rank: string): void {
        const name = d?.name;
        ListPopup.setText(row, 'Rank', rank);
        ListPopup.setText(row, 'Name', cut(ListPopup.txt(name)));
        ListPopup.setText(row, 'Score', ListPopup.txt(d?.numScore));
        const self = name !== undefined && name === Save.userName;
        const mark = row.getChildByName('Self');
        if (mark) mark.active = self;
    }
}
