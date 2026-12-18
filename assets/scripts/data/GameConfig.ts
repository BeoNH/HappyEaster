export interface LevelConfig {
    eggFrame: number;
    swingStart: number;
    swingMax: number;
    goalOffsetX: number;
    goalOffsetY: number;
    goalPoly: number[];
    balloonBunny: boolean;
}

export interface SpriteDef {
    scale: number;
    ax: number;
    ay: number;
    frames: number;
    fps: number;
}

export const DESIGN_W = 1260;
export const DESIGN_H = 600;

export const BUNNY_X = 302;
export const BUNNY_Y = 411;
export const HAND_X = 333;
export const HAND_Y = 402;
export const HAND_TIP_X = 80.2;
export const HAND_TIP_Y = 6.0;
export const HAND_START_ANGLE = 148.83;

export const LAUNCH_SCALE = 7.1;
export const GRAVITY = 500;
export const SCORE_PER_GOAL = 10;
export const MAX_DT = 1 / 30;

export const SHOW_DIST = 82;
export const AUTO_FIRE_DIST = 300;
export const RELEASE_ANGULAR_VELOCITY = -360;
export const DOT_COUNT = 27;
export const DOT_STEP = 1 / 3;
export const DOT_GRAVITY_TERM = 5;
export const DOT_HIDE_Y = 820;

export const RESPAWN_DELAY = 0.5;
export const MISS_DELAY = 0.5;
export const POPUP_DELAY = 1.5;

export const BALLOON_START_X = 1000;
export const BALLOON_START_Y = 120;
export const BALLOON_SPEED = 60;
export const BALLOON_TOP_Y = -140;
export const BALLOON_BOTTOM_Y = 100;
export const BALLOON_SWING_PERIOD = 3;
export const BASKET_DROP = 447.3;

export const CHICK_SPEED = 100;
export const CHICK_LEFT_X = 360;
export const CHICK_RIGHT_X = 900;
export const CHICK_MAX = 4;

export const BODY = {
    friction: 0.5,
    restitution: 0.2,
    density: 1,
    groundTopY: 600,
    groundThickness: 40,
    eggDensity: 5,
    eggFriction: 0.5,
    eggRestitution: 0.5,
    eggAngularDamping: 0.1,
    chickDensity: 1,
    chickFriction: 1,
    chickRestitution: 0.2,
    chickLinearDamping: 0.1,
};

export const SPRITES: { [name: string]: SpriteDef } = {
    bg: { scale: 1, ax: 0, ay: 1, frames: 1, fps: 0 },
    bunny: { scale: 0.8, ax: 0.128571, ay: 0.380463, frames: 23, fps: 24 },
    hand: { scale: 0.2, ax: 0.024331, ay: 0.717391, frames: 1, fps: 0 },
    egg: { scale: 0.3, ax: 0.522388, ay: 0.494024, frames: 2, fps: 0 },
    parachut: { scale: 0.7, ax: 0.5, ay: 0.62362, frames: 1, fps: 0 },
    basket: { scale: 0.7, ax: 0.498305, ay: 0.428571, frames: 1, fps: 0 },
    balloonBunny: { scale: 0.755915, ax: 0.506383, ay: 0.515385, frames: 23, fps: 24 },
    chick: { scale: 1, ax: 0.47619, ay: 0.507937, frames: 12, fps: 24 },
    grass: { scale: 1, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    dot: { scale: 0.5, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    btnPlay: { scale: 0.5, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    btnBack: { scale: 0.4, ax: 0.44837, ay: 0.552083, frames: 1, fps: 0 },
    btnRestartTop: { scale: 0.4, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    gameOverPanel: { scale: 0.8, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    btnMenu: { scale: 0.6, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    btnRestart: { scale: 0.6, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    fxFlower: { scale: 1, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
    fxStar: { scale: 1, ax: 0.5, ay: 0.5, frames: 1, fps: 0 },
};

function scaled(poly: number[], s: number): number[] {
    const out: number[] = [];
    for (let i = 0; i < poly.length; i++) out.push(poly[i] * s);
    return out;
}

const EGG_SCALE = 0.3;
const BODY_SCALE = 0.7;

export const EGG_POLYS: number[][] = [
    scaled([-83.5, -54.5, -20.0, -123.5, 20.5, -123.5, 76.0, -59.0, 95.5, 22.25, 64.5, 100.5, -3.5, 123.5, -68.5, 98.0, -95.5, 20.25], EGG_SCALE),
    scaled([-80.37, -75.04, -25.88, -124.0, 9.43, -123.0, 59.16, -82.67, 87.5, 2.88, 66.58, 86.35, -10.83, 121.0, -89.96, 76.78, -104.5, 6.82], EGG_SCALE),
];

export const PARACHUT_POLY: number[] = scaled([-340.23, -186.73, -181.4, -318.0, 55.7, -340.0, 316.0, 131.64, 104.1, 368.73, -110.11, 365.83, -259.96, 215.18, -354.0, 12.23], BODY_SCALE);

export const BASKET_POLY: number[] = scaled([-122.5, -104.0, -64.25, 43.5, 83.0, 28.0, 116.19, -104.0, 148.0, -13.0, 72.0, 77.5, -75.5, 78.0, -143.25, -6.0], BODY_SCALE);

export const CHICK_POLY: number[] = [-19, -31, 21, -31, 21, 29, -19, 29];

export const LEVEL: LevelConfig = {
    eggFrame: 0,
    swingStart: 5,
    swingMax: 10,
    goalOffsetX: 1,
    goalOffsetY: -115,
    goalPoly: [-5.29, 35.53, 58.96, 35.53, 43.84, 130.02, -5.29, 130.02],
    balloonBunny: true,
};
