import { _decorator, Node } from 'cc';
import { ListPopup } from './ListPopup';

const { ccclass } = _decorator;

const p2 = (n: number) => (n < 10 ? '0' : '') + n;

function formatDate(iso: any): string {
    const t = iso ? new Date(iso) : null;
    if (!t || isNaN(t.getTime())) return '-';
    return `${p2(t.getDate())}/${p2(t.getMonth() + 1)}/${t.getFullYear()} ${p2(t.getHours())}:${p2(t.getMinutes())}`;
}

@ccclass('HistoryPopup')
export class HistoryPopup extends ListPopup {
    protected get path(): string {
        return '/getHistory';
    }

    protected get title(): string {
        return 'HISTORY';
    }

    protected onData(res: any): void {
        this.showItems(res?.history);
    }

    protected fillRow(row: Node, d: any, _i: number): void {
        ListPopup.setText(row, 'Date', formatDate(d?.date));
        ListPopup.setText(row, 'Time', d?.numTime === undefined || d?.numTime === null ? '-' : `${d.numTime}s`);
        ListPopup.setText(row, 'Score', ListPopup.txt(d?.numScore));
    }
}
