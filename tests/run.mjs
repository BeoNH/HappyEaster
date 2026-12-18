import { registerHooks } from 'node:module';
import { readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

process.removeAllListeners('warning');

registerHooks({
    resolve(specifier, context, nextResolve) {
        try {
            return nextResolve(specifier, context);
        } catch (err) {
            const relative = specifier.startsWith('.') || specifier.startsWith('/');
            if (relative && !/\.[a-z]+$/i.test(specifier)) return nextResolve(specifier + '.ts', context);
            throw err;
        }
    },
});

const dir = dirname(fileURLToPath(import.meta.url));
const files = readdirSync(dir).filter((f) => /\.test\.(ts|mjs)$/.test(f)).sort();
for (const f of files) await import(pathToFileURL(join(dir, f)).href);
