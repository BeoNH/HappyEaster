export interface Vec2 {
    x: number;
    y: number;
}

export interface Rect {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}

export const DEG = Math.PI / 180;

export function rotatePoint(x: number, y: number, deg: number, out: Vec2): Vec2 {
    const r = deg * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    out.x = x * c - y * s;
    out.y = x * s + y * c;
    return out;
}

export function transformPolygon(src: ArrayLike<number>, x: number, y: number, deg: number, out: number[]): number[] {
    const r = deg * DEG;
    const c = Math.cos(r);
    const s = Math.sin(r);
    out.length = src.length;
    for (let i = 0; i < src.length; i += 2) {
        const px = src[i];
        const py = src[i + 1];
        out[i] = x + px * c - py * s;
        out[i + 1] = y + px * s + py * c;
    }
    return out;
}

function separatedOnEdges(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
    const n = a.length;
    for (let i = 0; i < n; i += 2) {
        const j = (i + 2) % n;
        const nx = a[j + 1] - a[i + 1];
        const ny = a[i] - a[j];
        if (nx === 0 && ny === 0) continue;
        let minA = Infinity;
        let maxA = -Infinity;
        for (let k = 0; k < n; k += 2) {
            const p = a[k] * nx + a[k + 1] * ny;
            if (p < minA) minA = p;
            if (p > maxA) maxA = p;
        }
        let minB = Infinity;
        let maxB = -Infinity;
        for (let k = 0; k < b.length; k += 2) {
            const p = b[k] * nx + b[k + 1] * ny;
            if (p < minB) minB = p;
            if (p > maxB) maxB = p;
        }
        if (maxA <= minB || maxB <= minA) return true;
    }
    return false;
}

export function polygonsOverlap(a: ArrayLike<number>, b: ArrayLike<number>): boolean {
    if (a.length < 6 || b.length < 6) return false;
    return !separatedOnEdges(a, b) && !separatedOnEdges(b, a);
}

export function pointInPolygon(px: number, py: number, poly: ArrayLike<number>): boolean {
    let inside = false;
    const n = poly.length;
    for (let i = 0, j = n - 2; i < n; j = i, i += 2) {
        const xi = poly[i];
        const yi = poly[i + 1];
        const xj = poly[j];
        const yj = poly[j + 1];
        if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
}

export function polygonAABB(poly: ArrayLike<number>, out: Rect): Rect {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < poly.length; i += 2) {
        const x = poly[i];
        const y = poly[i + 1];
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
    }
    out.minX = minX;
    out.minY = minY;
    out.maxX = maxX;
    out.maxY = maxY;
    return out;
}
