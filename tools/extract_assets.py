import json, math, os, subprocess, sys
from PIL import Image, ImageDraw

SRC = sys.argv[1]
OUT = sys.argv[2]
TEX = os.path.join(OUT, 'assets/resources/textures')
AUD = os.path.join(OUT, 'assets/resources/audio')
DATA = os.path.join(OUT, 'assets/scripts/data')
for d in (TEX, AUD, DATA):
    os.makedirs(d, exist_ok=True)

project = json.load(open(os.path.join(SRC, 'data.json'), encoding='utf8'))['project']
objects = {o[0]: o for o in project[3]}
sheets = {}


def cut(url, x, y, w, h, rotated):
    if url not in sheets:
        sheets[url] = Image.open(os.path.join(SRC, url)).convert('RGBA')
    if rotated:
        return sheets[url].crop((x, y, x + h, y + w)).transpose(Image.ROTATE_90)
    return sheets[url].crop((x, y, x + w, y + h))


def save(img, rel):
    p = os.path.join(TEX, rel + '.png')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    img.save(p, optimize=True)


defs = {}
WANT = [
    ('bg', 0, [0], 'bg'), ('dot5', 0, [0], 'dot'), ('bunny', 0, None, 'bunny'),
    ('Eggs', 0, [0, 1], 'egg'), ('btnRestartTop', 0, [0], 'btnRestartTop'),
    ('parachut', 0, [0], 'parachut'), ('basket', 0, [0], 'basket'),
    ('checkGoal', 0, None, 'balloonBunny'), ('chick', 0, None, 'chick'),
    ('hand', 0, [0], 'hand'), ('btnPlay', 0, [0], 'btnPlay'),
    ('live', 0, None, 'liveEasy'), ('live', 1, None, 'liveHard'),
    ('btnBack', 0, [0], 'btnBack'), ('gameOverPanel', 0, [0], 'gameOverPanel'),
    ('btnMenu', 0, [0], 'btnMenu'), ('btnRestart', 0, [0], 'btnRestart'),
    ('modeEasy', 0, None, 'modeEasy'), ('modeHard', 0, None, 'modeHard'),
]
for obj, ai, pick, name in WANT:
    anim = objects[obj][7][ai]
    frames = anim[7] if pick is None else [anim[7][i] for i in pick]
    left = max(math.ceil(f[8] * f[4]) for f in frames)
    top = max(math.ceil(f[9] * f[5]) for f in frames)
    right = max(math.ceil((1 - f[8]) * f[4]) for f in frames)
    bottom = max(math.ceil((1 - f[9]) * f[5]) for f in frames)
    single = len(frames) == 1
    info = {'w': frames[0][4], 'h': frames[0][5], 'fps': anim[1], 'loop': anim[2], 'polys': []}
    for i, f in enumerate(frames):
        url, _, x, y, w, h, rot, _, ox, oy, _, poly = f
        img = cut(url, x, y, w, h, rot)
        info['polys'].append([[round(poly[k] * w, 2), round(poly[k + 1] * h, 2)] for k in range(0, len(poly), 2)])
        if single:
            save(img, name)
            info.update(ax=ox, ay=1 - oy)
        else:
            canvas = Image.new('RGBA', (left + right, top + bottom))
            canvas.paste(img, (round(left - ox * w), round(top - oy * h)))
            save(canvas, '%s/%s_%02d' % (name, name, i))
            info.update(w=left + right, h=top + bottom, ax=left / (left + right), ay=bottom / (top + bottom))
    info['frames'] = len(frames)
    defs[name] = info
for obj, name in (('grass', 'grass'), ('eggParticl', 'fxFlower'), ('goalParticl', 'fxStar')):
    t = objects[obj][6]
    save(cut(t[0], t[2], t[3], t[4], t[5], t[6]), name)
    defs[name] = {'w': t[4], 'h': t[5]}

json.dump(defs, open(os.path.join(OUT, 'tools/sprite_defs.json'), 'w'), indent=1)

import imageio_ffmpeg
ff = imageio_ffmpeg.get_ffmpeg_exe()
for n, o in (('click', 'click'), ('coll', 'coll'), ('crack', 'crack'), ('launch', 'launch'), ('liveminus', 'liveminus'), ('lose-cc0', 'lose'), ('star', 'star')):
    subprocess.run([ff, '-y', '-loglevel', 'error', '-i', os.path.join(SRC, 'media', n + '.webm'), '-codec:a', 'libmp3lame', '-b:a', '96k', os.path.join(AUD, o + '.mp3')], check=True)

names = sorted(defs)
W = 200
sheet = Image.new('RGBA', (W * 8, W * 4), (90, 120, 90, 255))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(names):
    p = os.path.join(TEX, n + '.png')
    if not os.path.exists(p):
        p = os.path.join(TEX, n, n + '_00.png')
    im = Image.open(p)
    im.thumbnail((W - 20, W - 30))
    X, Y = (i % 8) * W, (i // 8) * W
    sheet.paste(im, (X + 10, Y + 20), im)
    d.text((X + 5, Y + 4), n, fill='white')
sheet.save(sys.argv[3])
