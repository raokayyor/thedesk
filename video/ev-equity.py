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
    # (duration, draw(d, t)) ; t in seconds within the scene
    def s1(d, t):
        text(d, (90, 620), 'Enterprise value', G(600, 112), INK, ease(t / .6))
        text(d, (90, 750), 'vs', G(500, 90), ORANGE, ease((t - .3) / .6))
        text(d, (90, 860), 'equity value', G(600, 112), INK, ease((t - .5) / .6))
        text(d, (90, 1060), 'Explained in under a minute.', S(500, 46), MUTE, ease((t - 1) / .6))
        text(d, (90, 1700), 'The Desk', G(600, 56), INK, ease((t - 1.3) / .6))
    def s2(d, t):
        chrome(d, 1, T); text(d, (90, 300), 'Start with a house.', G(600, 84), INK, ease(t / .5))
        para(d, 90, 430, 'It’s worth £300k. You have a £200k mortgage.', S(500, 50), MUTE, ease((t - .6) / .5))
        bar(d, 200, 760, 300, 640, INK, 'The whole house', '£300k', (t - 1.4) / 1)
        x = 620
        if t > 2.6:
            a = ease((t - 2.6) / 1); d.rounded_rectangle((x, 760 + 640 - 640 * a, x + 300, 1400), 14, fill=mix(MUTE, 1))
            d.rounded_rectangle((x, 760 + 640 - 640 * a, x + 300, 760 + 640 - 640 * a + 213 * a), 14, fill=mix(ORANGE, 1))
            if a > .9: text(d, (x + 150, 1030), 'Mortgage', S(700, 36), CREAM, 1, 'ma'); text(d, (x + 150, 1080), '£200k', G(600, 50), CREAM, 1, 'ma')
            if a > .9: text(d, (x + 150, 790), 'Yours', S(700, 36), CREAM, 1, 'ma'); text(d, (x + 150, 835), '£100k', G(600, 50), CREAM, 1, 'ma')
        para(d, 90, 1530, 'The house is worth £300k. Your share is £100k.', S(600, 48), INK, ease((t - 4.2) / .5))
    def s3(d, t):
        chrome(d, 2, T); text(d, (90, 300), 'A company is the same.', G(600, 84), INK, ease(t / .5))
        text(d, (90, 520), 'ENTERPRISE VALUE', S(700, 34), ORANGE, ease((t - .6) / .5))
        y = para(d, 90, 580, 'The whole business, to everyone who funds it: lenders and shareholders.', G(500, 66), INK, ease((t - .8) / .5))
        text(d, (90, y + 100), 'EQUITY VALUE', S(700, 34), ORANGE, ease((t - 2.4) / .5))
        y = para(d, 90, y + 160, 'Just the shareholders’ part.', G(500, 66), INK, ease((t - 2.6) / .5))
        para(d, 90, y + 40, 'For a listed company: share price × shares.', S(500, 46), MUTE, ease((t - 3.4) / .5))
    def s4(d, t):
        chrome(d, 3, T); text(d, (90, 300), 'The bridge', G(600, 84), INK, ease(t / .5))
        para(d, 90, 420, 'Shares worth £80m. Debt £30m. Cash £10m.', S(500, 48), MUTE, ease((t - .4) / .5))
        base, sc, x0, bw = 1450, 7.5, 120, 190
        # equity
        if t > 1:
            a = ease((t - 1) / .8); d.rounded_rectangle((x0, base - 80 * sc * a, x0 + bw, base), 12, fill=INK)
            if a > .9: text(d, (x0 + bw / 2, base - 80 * sc / 2 - 20), '£80m', G(600, 52), CREAM, 1, 'ma'); text(d, (x0 + bw / 2, base + 26), 'Equity', S(700, 34), MUTE, 1, 'ma')
        if t > 2.2:
            a = ease((t - 2.2) / .8); x = x0 + bw + 40; top = base - 80 * sc
            d.rounded_rectangle((x, top - 30 * sc * a, x + bw, top), 12, fill=ORANGE); d.rectangle((x, top, x + bw, base), outline=LINE, width=3)
            if a > .9: text(d, (x + bw / 2, top - 30 * sc / 2 - 20), '+£30m', G(600, 50), CREAM, 1, 'ma'); text(d, (x + bw / 2, base + 26), '+ Debt', S(700, 34), MUTE, 1, 'ma')
        if t > 3.4:
            a = ease((t - 3.4) / .8); x = x0 + 2 * (bw + 40); top = base - 110 * sc
            d.rectangle((x, top, x + bw, top + 10 * sc * a), fill=(214, 211, 205)); d.rectangle((x, top + 10 * sc, x + bw, base), outline=LINE, width=3)
            if a > .9: text(d, (x + bw / 2, top + 10 * sc + 20), '−£10m', G(600, 50), ORANGE, 1, 'ma'); text(d, (x + bw / 2, base + 26), '− Cash', S(700, 34), MUTE, 1, 'ma')
        if t > 4.6:
            a = ease((t - 4.6) / .8); x = x0 + 3 * (bw + 40)
            d.rounded_rectangle((x, base - 100 * sc * a, x + bw, base), 12, fill=GREEN)
            if a > .9: text(d, (x + bw / 2, base - 100 * sc / 2 - 20), '£100m', G(600, 52), CREAM, 1, 'ma'); text(d, (x + bw / 2, base + 26), '= EV', S(700, 34), INK, 1, 'ma')
        text(d, (W / 2, 1620), 'EV = equity + debt − cash', G(600, 70), INK, ease((t - 6) / .5), 'ma')
    def s5(d, t):
        chrome(d, 4, T); para(d, 90, 300, 'Why add debt and take off cash?', G(600, 76), INK, ease(t / .5))
        y = para(d, 90, 560, 'If you buy the whole company, you take on its debt.', G(500, 66), INK, ease((t - .6) / .5))
        text(d, (90, y + 10), 'That costs you more: add it.', S(600, 48), ORANGE, ease((t - 1.6) / .5))
        y = para(d, 90, y + 180, 'You also get its cash.', G(500, 66), INK, ease((t - 2.6) / .5))
        text(d, (90, y + 10), 'That pays some back: take it off.', S(600, 48), ORANGE, ease((t - 3.4) / .5))
    def s6(d, t):
        chrome(d, 5, T); text(d, (90, 300), 'Which goes with what?', G(600, 84), INK, ease(t / .5))
        for i, (a, b, c) in enumerate([('Enterprise value', 'EV / EBITDA', 'Before interest: ignores how it’s funded.'), ('Equity value', 'P / E', 'After interest: what’s left for shareholders.')]):
            y = 560 + i * 460; al = ease((t - .6 - i * 1.4) / .5)
            if al > 0: d.rounded_rectangle((90, y + (1 - al) * 30, W - 90, y + 380 + (1 - al) * 30), 24, fill=mix((255, 253, 250), al), outline=mix(LINE, al), width=3)
            text(d, (140, y + 50), a.upper(), S(700, 32), ORANGE, al); text(d, (140, y + 110), b, G(600, 96), INK, al)
            para(d, 140, y + 250, c, S(500, 42), MUTE, al, 800)
    def s7(d, t):
        chrome(d, 6, T); text(d, (90, 300), 'Say it in an interview', G(600, 84), INK, ease(t / .5))
        al = ease((t - .6) / .6)
        if al > 0: d.rounded_rectangle((90, 520, W - 90, 1240), 28, fill=mix(INK, al))
        y = 600
        for i, l in enumerate(wrap('“Enterprise value is what you’d pay for the whole business. You get to equity value by taking off the debt and adding back the cash.”', G(500, 68), 780)):
            d.text((150, y + i * 86 + (1 - al) * 30), l, font=G(500, 68), fill=tuple(int(INK[k] + (CREAM[k] - INK[k]) * al) for k in range(3)))
        text(d, (90, 1330), 'Then add an example with numbers.', S(600, 46), MUTE, ease((t - 2.5) / .5))
    def s8(d, t):
        text(d, (90, 640), 'Practise it.', G(600, 112), INK, ease(t / .5))
        para(d, 90, 800, 'Answer it out loud on The Desk and get marked out of 5.', S(500, 52), MUTE, ease((t - .5) / .5))
        text(d, (90, 1100), 'Learning Hub', G(600, 72), ORANGE, ease((t - 1.1) / .5))
        text(d, (90, 1200), 'thedeskfinance.co.uk', S(600, 48), INK, ease((t - 1.4) / .5))
    return [(4.0, s1), (6.5, s2), (6.5, s3), (8.0, s4), (6.0, s5), (6.5, s6), (7.0, s7), (4.5, s8)]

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
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'out/list.txt', '-c', 'copy', 'ev-vs-equity-value.mp4'], check=True)
print('done', sum(d for d, _ in scenes()), 's')
