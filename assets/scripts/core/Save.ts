import { sys } from 'cc';

const BASE_KEY = 'happyeaster.save';

function storageKey(): string {
    return Save.userName ? BASE_KEY + '_' + Save.userName : BASE_KEY;
}

export class Save {
    static best = 0;
    static userName = '';

    static load(): void {
        Save.best = 0;
        try {
            const raw = sys.localStorage.getItem(storageKey());
            if (!raw) return;
            const data = JSON.parse(raw);
            const best = data && data.best;
            if (typeof best === 'number' && isFinite(best) && best > 0) Save.best = Math.floor(best);
        } catch (e) {
            Save.best = 0;
        }
    }

    static setBest(value: number): void {
        Save.best = value;
        const key = storageKey();
        try {
            sys.localStorage.setItem(key, JSON.stringify({ best: value }));
        } catch (e) {
            console.error('Save: cannot write', key);
        }
    }
}
