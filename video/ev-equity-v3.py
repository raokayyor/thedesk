# The Desk learning hub explainer: Enterprise value vs equity value. 1080x1920, 30fps. One mp4 per scene, then concat.
import subprocess, os, math
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
F = '/tmp/fonts/'
G = lambda w, s: ImageFont.truetype(F + f'pkg-fontsource-eb-garamond-5.3.1/files/eb-garamond-latin-{w}-normal.woff', s)
S = lambda w, s: ImageFont.truetype(F + f'pkg-fontsource-figtree-5.3.1/files/figtree-latin-{w}-normal.woff', s)
CREAM, INK, ORANGE, MUTE, GREEN, LINE = (244, 241, 236), (31, 42, 46), (196, 86, 42), (93, 103, 107), (21, 128, 61), (228, 222, 212)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def mix(c, a): return tuple(int(CREAM[i] + (c[i] - CREAM[i]) * a) for i in range(3))
def text(d, xy, s, font, col, a=1, anchor='la', dy=0):
    if a <= 0: return
    d.text((xy[0], xy[1] + (1 - a) * 30 + dy), s, font=font, fill=mix(col, a), anchor=anchor)
def wrap(s, font, width):
    words, lines, cur = s.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if font.getlength(t) <= width: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]
def para(d, x, y, s, font, col, a, width=900, lh=1.25):
    for i, l in enumerate(wrap(s, font, width)): text(d, (x, y + i * font.size * lh), l, font, col, a)
    return y + len(wrap(s, font, width)) * font.size * lh
def chrome(d, n, total):
    text(d, (90, 110), 'THE DESK · LEARNING HUB', S(700, 30), ORANGE)
    text(d, (W - 90, 110), f'{n}/{total}', S(600, 30), MUTE, anchor='ra')
    d.rectangle((90, 170, W - 90, 174), fill=LINE); d.rectangle((90, 170, 90 + (W - 180) * n / total, 174), fill=INK)
def bar(d, x, y, w, h, col, label, val, a, font=S(700, 40)):
    if a <= 0: return
    hh = h * ease(a); d.rounded_rectangle((x, y + h - hh, x + w, y + h), 14, fill=mix(col, 1))
    if a > 0.6: text(d, (x + w / 2, y + h - hh - 80), val, G(600, 56), INK, min(1, (a - .6) / .4), 'ma'); text(d, (x + w / 2, y + h + 26), label, font, MUTE, min(1, (a - .6) / .4), 'ma')
T = 6
def scenes():
    def s1(d, t):
        text(d, (90, 640), 'Enterprise value', G(600, 112), INK, ease(t / .35))
        text(d, (90, 770), 'vs', G(500, 90), ORANGE, ease((t - .2) / .35))
        text(d, (90, 880), 'equity value', G(600, 112), INK, ease((t - .35) / .35))
        text(d, (90, 1080), 'Explained simply.', S(500, 46), MUTE, ease((t - .7) / .35))
    def s2(d, t):
        chrome(d, 1, T); text(d, (90, 290), 'Start with a house.', G(600, 84), INK, ease(t / .35))
        para(d, 90, 410, 'Worth £300k. £200k mortgage. £20k cash in the safe.', S(500, 48), MUTE, ease((t - .3) / .35))
        base, sc, bw = 1330, 1.9, 210
        def blk(x, top, h, col, lab, val, a, txt=CREAM):
            if a <= 0: return
            hh = h * ease(a); d.rounded_rectangle((x, top + h - hh, x + bw, top + h), 12, fill=col)
            if a > .9: text(d, (x + bw / 2, top + h / 2 - 34), val, G(600, 50), txt, 1, 'ma'); text(d, (x + bw / 2, base + 24), lab, S(700, 32), MUTE, 1, 'ma')
        blk(90, base - 300 * sc, 300 * sc, INK, 'House', '£300k', (t - .9) / .5)
        blk(90 + 240, base - 300 * sc, 200 * sc, ORANGE, '− Mortgage', '−£200k', (t - 1.6) / .5)
        blk(90 + 480, base - 100 * sc - 20 * sc, 20 * sc, GREEN, '+ Cash', '+£20k', (t - 2.3) / .5)
        blk(90 + 720, base - 120 * sc, 120 * sc, (90, 104, 110), '= Yours', '£120k', (t - 3.0) / .5)
        para(d, 90, 1440, 'The house is the enterprise value. What’s yours is the equity.', S(600, 46), INK, ease((t - 3.7) / .4))
    def s3(d, t):
        chrome(d, 2, T); text(d, (90, 290), 'A company is the same.', G(600, 84), INK, ease(t / .35))
        text(d, (90, 500), 'ENTERPRISE VALUE', S(700, 34), ORANGE, ease((t - .4) / .35))
        y = para(d, 90, 560, 'The whole business, to everyone who funds it.', G(500, 68), INK, ease((t - .5) / .35))
        text(d, (90, y + 90), 'EQUITY VALUE', S(700, 34), ORANGE, ease((t - 1.6) / .35))
        y = para(d, 90, y + 150, 'Just the shareholders’ part: share price × shares.', G(500, 68), INK, ease((t - 1.7) / .35))
    def s4(d, t):
        chrome(d, 3, T); text(d, (90, 290), 'The bridge', G(600, 84), INK, ease(t / .35))
        para(d, 90, 400, 'Shares worth £80m. Debt £30m. Cash £10m.', S(500, 48), MUTE, ease((t - .25) / .35))
        base, sc, x0, bw = 1400, 7.2, 120, 190
        if t > .7:
            a = ease((t - .7) / .5); d.rounded_rectangle((x0, base - 80 * sc * a, x0 + bw, base), 12, fill=INK)
            if a > .9: text(d, (x0 + bw / 2, base - 80 * sc / 2 - 20), '£80m', G(600, 52), CREAM, 1, 'ma'); text(d, (x0 + bw / 2, base + 26), 'Equity', S(700, 34), MUTE, 1, 'ma')
        if t > 1.4:
            a = ease((t - 1.4) / .5); x = x0 + bw + 40; top = base - 80 * sc
            d.rounded_rectangle((x, top - 30 * sc * a, x + bw, top), 12, fill=ORANGE); d.rectangle((x, top, x + bw, base), outline=LINE, width=3)
            if a > .9: text(d, (x + bw / 2, top - 30 * sc / 2 - 20), '+£30m', G(600, 50), CREAM, 1, 'ma'); text(d, (x + bw / 2, base + 26), '+ Debt', S(700, 34), MUTE, 1, 'ma')
        if t > 2.1:
            a = ease((t - 2.1) / .5); x = x0 + 2 * (bw + 40); top = base - 110 * sc
            d.rectangle((x, top, x + bw, top + 10 * sc * a), fill=(214, 211, 205)); d.rectangle((x, top + 10 * sc, x + bw, base), outline=LINE, width=3)
            if a > .9: text(d, (x + bw / 2, top + 10 * sc + 20), '−£10m', G(600, 50), ORANGE, 1, 'ma'); text(d, (x + bw / 2, base + 26), '− Cash', S(700, 34), MUTE, 1, 'ma')
        if t > 2.8:
            a = ease((t - 2.8) / .5); x = x0 + 3 * (bw + 40)
            d.rounded_rectangle((x, base - 100 * sc * a, x + bw, base), 12, fill=GREEN)
            if a > .9: text(d, (x + bw / 2, base - 100 * sc / 2 - 20), '£100m', G(600, 52), CREAM, 1, 'ma'); text(d, (x + bw / 2, base + 26), '= EV', S(700, 34), INK, 1, 'ma')
        text(d, (W / 2, 1560), 'EV = equity + debt − cash', G(600, 70), INK, ease((t - 3.5) / .35), 'ma')
        para(d, 90, 1680, 'Buy the whole company: you take on its debt, and you get its cash.', S(500, 42), MUTE, ease((t - 3.9) / .35))
    def s5(d, t):
        chrome(d, 4, T); text(d, (90, 290), 'Why EV / EBITDA?', G(600, 84), INK, ease(t / .35))
        y = para(d, 90, 480, 'EBITDA is earned before interest, so it belongs to lenders and shareholders.', G(500, 64), INK, ease((t - .4) / .35))
        y = para(d, 90, y + 30, 'Just like EV.', G(600, 64), ORANGE, ease((t - 1.6) / .35))
        y = para(d, 90, y + 120, 'Earnings are after interest: they belong to shareholders. So P/E goes with equity value.', S(500, 46), MUTE, ease((t - 2.4) / .35))
    def s6(d, t):
        chrome(d, 5, T); text(d, (90, 290), 'The follow-up they’ll ask', G(600, 80), INK, ease(t / .35))
        al = ease((t - .4) / .35)
        if al > 0: d.rounded_rectangle((90, 440, W - 90, 640), 22, fill=mix((255, 253, 250), al), outline=mix(LINE, al), width=3)
        text(d, (130, 490), '“Can EV be lower than equity value?”', G(600, 50), INK, al)
        y = para(d, 90, 730, 'Yes. When the company has more cash than debt.', G(600, 68), GREEN, ease((t - 1.3) / .35))
        para(d, 90, y + 50, 'Equity £100m + debt £10m − cash £40m = EV £70m.', S(600, 46), MUTE, ease((t - 2.3) / .35))
    def s7(d, t):
        chrome(d, 6, T); text(d, (90, 290), 'Say it in an interview', G(600, 84), INK, ease(t / .35))
        al = ease((t - .3) / .4)
        if al > 0: d.rounded_rectangle((90, 480, W - 90, 1200), 28, fill=mix(INK, al))
        for i, l in enumerate(wrap('“Enterprise value is what you’d pay for the whole business. You get to equity value by taking off the debt and adding back the cash.”', G(500, 68), 780)):
            d.text((150, 560 + i * 86 + (1 - al) * 30), l, font=G(500, 68), fill=tuple(int(INK[k] + (CREAM[k] - INK[k]) * al) for k in range(3)))
        text(d, (90, 1290), 'Then give the numbers: 80 + 30 − 10 = 100.', S(600, 46), MUTE, ease((t - 1.8) / .35))
    def s8(d, t):
        text(d, (90, 640), 'Now say it out loud.', G(600, 100), INK, ease(t / .35))
        para(d, 90, 800, 'Answer it on The Desk. Marked out of 5.', S(500, 52), MUTE, ease((t - .4) / .35))
        text(d, (90, 1060), 'Learning Hub', G(600, 72), ORANGE, ease((t - .8) / .35))
        text(d, (90, 1160), 'thedeskfinance.co.uk', S(600, 48), INK, ease((t - 1) / .35))
    base = [(2.5, s1), (6.0, s2), (4.0, s3), (6.0, s4), (5.0, s5), (5.0, s6), (5.0, s7), (3.0, s8)]
    # v3: timed to the ElevenLabs voiceover. Each scene lasts as long as its sentence; its build is spread across it.
    new = [2.59, 14.23, 8.83, 11.79, 7.81, 7.55, 10.68, 3.55]
    def warp(fn, k): return lambda d, t: fn(d, t / k)
    return [(n, warp(fn, max(1, n / o * 0.8))) for (o, fn), n in zip(base, new)]

os.makedirs('out', exist_ok=True); files = []
for i, (dur, draw) in enumerate(scenes()):
    n = int(dur * FPS); tmp, fin = f'out/s{i}.tmp.mp4', f'out/s{i}.mp4'
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for f in range(n):
        t = f / FPS; im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im); draw(d, t)
        fade = min(1, t / .25, (dur - t) / .25)          # fade from/to cream inside each file
        if fade < 1: im = Image.blend(Image.new('RGB', (W, H), CREAM), im, max(0, fade))
        p.stdin.write(im.tobytes())
    p.stdin.close(); assert p.wait() == 0; os.replace(tmp, fin); files.append(fin)
    if os.environ.get('STILLS'): pass
open('out/list.txt', 'w').write(''.join(f"file '{os.path.basename(f)}'\n" for f in files))
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'out/list.txt', '-c', 'copy', 'ev-silent-v3.mp4'], check=True)
print('done', sum(d for d, _ in scenes()), 's')
