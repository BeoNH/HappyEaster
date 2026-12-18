import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pointInPolygon, polygonAABB, polygonsOverlap, rotatePoint, transformPolygon } from '../assets/scripts/game/Geom';

const near = (a: number, b: number, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} != ${b}`);

test('rotatePoint is clockwise with y down', () => {
    const out = { x: 0, y: 0 };
    rotatePoint(1, 0, 90, out);
    near(out.x, 0);
    near(out.y, 1);
    rotatePoint(0, 1, 90, out);
    near(out.x, -1);
    near(out.y, 0);
});

test('transformPolygon rotates then translates', () => {
    const out: number[] = [];
    transformPolygon([1, 0, 0, 1, -1, 0], 10, 20, 90, out);
    near(out[0], 10);
    near(out[1], 21);
    near(out[2], 9);
    near(out[3], 20);
});

test('SAT overlap', () => {
    const a = [0, 0, 10, 0, 10, 10, 0, 10];
    assert.equal(polygonsOverlap(a, [5, 5, 15, 5, 15, 15, 5, 15]), true);
    assert.equal(polygonsOverlap(a, [11, 0, 21, 0, 21, 10, 11, 10]), false);
    assert.equal(polygonsOverlap(a, [10, 0, 20, 0, 20, 10, 10, 10]), false);
    assert.equal(polygonsOverlap(a, [4, 4, 6, 4, 6, 6, 4, 6]), true);
    assert.equal(polygonsOverlap(a, [8, 8, 20, 8, 14, 20]), true);
    assert.equal(polygonsOverlap(a, [11, 11, 20, 11, 15, 20]), false);
});

test('SAT overlap with rotated diamond near corner', () => {
    const a = [0, 0, 10, 0, 10, 10, 0, 10];
    const diamond: number[] = [];
    transformPolygon([-5, 0, 0, -5, 5, 0, 0, 5], 14, 5, 0, diamond);
    assert.equal(polygonsOverlap(a, diamond), true);
    transformPolygon([-5, 0, 0, -5, 5, 0, 0, 5], 16, 5, 0, diamond);
    assert.equal(polygonsOverlap(a, diamond), false);
    transformPolygon([-5, 0, 0, -5, 5, 0, 0, 5], 14, 14, 0, diamond);
    assert.equal(polygonsOverlap(a, diamond), false);
});

test('pointInPolygon', () => {
    const tri = [0, 0, 10, 0, 0, 10];
    assert.equal(pointInPolygon(2, 2, tri), true);
    assert.equal(pointInPolygon(8, 8, tri), false);
    assert.equal(pointInPolygon(-1, 2, tri), false);
});

test('polygonAABB', () => {
    const r = polygonAABB([1, 5, -3, 2, 4, -6], { minX: 0, minY: 0, maxX: 0, maxY: 0 });
    assert.deepEqual(r, { minX: -3, minY: -6, maxX: 4, maxY: 5 });
});
