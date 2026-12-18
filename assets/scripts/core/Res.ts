import { resources, SpriteFrame } from 'cc';

const ROOT = 'textures/';
const SUFFIX = '/spriteFrame';

export class Res {
    private static frames: { [name: string]: SpriteFrame } = {};

    static preload(): Promise<void> {
        const infos = resources.getDirWithPath('textures', SpriteFrame);
        return Promise.all(
            infos.map(
                (info) =>
                    new Promise<void>((resolve, reject) => {
                        resources.load(info.path, SpriteFrame, (err, frame) => {
                            if (err) {
                                console.error('Res: cannot load', info.path, err);
                                reject(err);
                                return;
                            }
                            let name = info.path.indexOf(ROOT) === 0 ? info.path.substring(ROOT.length) : info.path;
                            if (name.length > SUFFIX.length && name.lastIndexOf(SUFFIX) === name.length - SUFFIX.length) {
                                name = name.substring(0, name.length - SUFFIX.length);
                            }
                            Res.frames[name] = frame;
                            resolve();
                        });
                    }),
            ),
        ).then(() => undefined);
    }

    static frame(name: string): SpriteFrame | null {
        const frame = Res.frames[name];
        if (!frame) {
            console.error('Res: missing sprite frame', name);
            return null;
        }
        return frame;
    }
}
