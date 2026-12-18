import { AudioClip, AudioSource, Node, resources } from 'cc';

export class Sfx {
    private static source: AudioSource | null = null;
    private static clips: { [name: string]: AudioClip } = {};

    static attach(owner: Node): void {
        Sfx.source = owner.getComponent(AudioSource) || owner.addComponent(AudioSource);
    }

    static preload(): Promise<void> {
        return new Promise((resolve, reject) => {
            resources.loadDir('audio', AudioClip, (err, clips) => {
                if (err) {
                    console.error('Sfx: cannot load resources/audio', err);
                    reject(err);
                    return;
                }
                for (const clip of clips) Sfx.clips[clip.name] = clip;
                resolve();
            });
        });
    }

    static play(name: string): void {
        const clip = Sfx.clips[name];
        if (!clip) {
            console.error('Sfx: missing clip', name);
            return;
        }
        if (!Sfx.source) {
            console.error('Sfx: no AudioSource attached, call Sfx.attach(node)');
            return;
        }
        Sfx.source.playOneShot(clip, 1);
    }
}
