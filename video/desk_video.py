# The Desk explainer videos: shared drawing + scene types. 1080x1920, 30fps, one mp4 per scene, joined with concat.
# A video is a list of scenes; each scene is (duration, kind, params). Items inside a scene appear one after another.
import subprocess, os, sys
from PIL import Image, ImageDraw, ImageFont
W, H, FPS = 1080, 1920, 30
F = '/tmp/fonts/'
def G(w, s): return ImageFont.truetype(F + f'pkg-fontsource-eb-garamond-5.3.1/files/eb-garamond-latin-{w}-normal.woff', s)
def S(w, s): return ImageFont.truetype(F + f'pkg-fontsource-figtree-5.3.1/files/figtree-latin-{w}-normal.woff', s)
CREAM, INK, ORANGE, MUTE, GREEN, LINE, PAPER, GREY = (244, 241, 236), (31, 42, 46), (196, 86, 42), (93, 103, 107), (21, 128, 61), (228, 222, 212), (255, 253, 250), (90, 104, 110)
def ease(x): x = max(0, min(1, x)); return 1 - (1 - x) ** 3
def mix(c, a, bg=CREAM): return tuple(int(bg[i] + (c[i] - bg[i]) * a) for i in range(3))
def text(d, xy, s, font, col, a=1, anchor='la', bg=CREAM):
    if a <= 0: return
    d.text((xy[0], xy[1] + (1 - a) * 26), s, font=font, fill=mix(col, a, bg), anchor=anchor)
def wrap(s, font, width):
    words, lines, cur = s.split(), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if font.getlength(t) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]
def para(d, x, y, s, font, col, a, width=900, lh=1.24, bg=CREAM, anchor='la'):
    ls = wrap(s, font, width)
    for i, l in enumerate(ls): text(d, (x, y + i * font.size * lh), l, font, col, a, anchor, bg)
    return y + len(ls) * font.size * lh

class Video:
    def __init__(self, slug, title, steps): self.slug, self.title, self.steps = slug, title, steps
    def chrome(self, d, n):
        text(d, (90, 110), 'THE DESK · LEARN', S(700, 30), ORANGE); text(d, (W - 90, 110), f'{n}/{self.steps}', S(600, 30), MUTE, anchor='ra')
        d.rectangle((90, 170, W - 90, 174), fill=LINE); d.rectangle((90, 170, 90 + (W - 180) * n / self.steps, 174), fill=INK)

# ---------- scene kinds ----------
def k_title(v, d, t, dur, p):
    y = 620; size = 108 if max(len(l) for l in p['lines']) <= 14 else 92      # one size for every title line
    for i, l in enumerate(p['lines']): text(d, (90, y + i * (size + 18)), l, G(600, size), ORANGE if l in ('vs', 'and') else INK, ease((t - i * .2) / .35))
    y += len(p['lines']) * (size + 18) - 125
    text(d, (90, y + len(p['lines']) * 125 + 70), p.get('sub', 'Explained simply.'), S(500, 46), MUTE, ease((t - .7) / .35))
def k_points(v, d, t, dur, p):
    """headline + a list of (kind, text) blocks appearing in turn. kinds: big, small, label, accent, green"""
    v.chrome(d, p['n']); y = para(d, 90, 290, p['head'], G(600, 80), INK, ease(t / .35)) + 60
    gap = (dur * .62) / max(1, len(p['items']))
    for i, (kind, s) in enumerate(p['items']):
        a = ease((t - .45 - i * gap) / .35)
        if kind == 'label': text(d, (90, y), s, S(700, 34), ORANGE, a); y += 56
        elif kind == 'big': y = para(d, 90, y, s, G(500, 64), INK, a) + 24
        elif kind == 'accent': y = para(d, 90, y, s, G(600, 62), ORANGE, a) + 24
        elif kind == 'green': y = para(d, 90, y, s, G(600, 62), GREEN, a) + 24
        elif kind == 'small': y = para(d, 90, y, s, S(500, 44), MUTE, a) + 30
        elif kind == 'formula': text(d, (W / 2, y + 20), s, G(600, 66), INK, a, 'ma'); y += 130
        elif kind == 'gap': y += 50
def k_bars(v, d, t, dur, p):
    """bars: list of (label, value, colour, mode) mode: 'abs' (from 0) | 'add' | 'sub' | 'total' (waterfall)."""
    v.chrome(d, p['n']); y = para(d, 90, 290, p['head'], G(600, 80), INK, ease(t / .35))
    if p.get('sub'): y = para(d, 90, y + 14, p['sub'], S(500, 46), MUTE, ease((t - .25) / .35))
    bars = p['bars']; n = len(bars); base = p.get('base', 1420); top = max(p.get('top', 620), y + 130); vmin = p.get('vmin', 0); vmax = p['vmax']; sc = (base - top) / (vmax - vmin)
    gapx = 26; bw = min(200, (W - 180 - gapx * (n - 1)) / n); x0 = (W - (n * bw + (n - 1) * gapx)) / 2
    run = 0; step = (dur * .55) / n
    for i, (lab, val, col, mode) in enumerate(bars):
        x = x0 + i * (bw + gapx); a = ease((t - .7 - i * step) / .45)
        if mode == 'range': lo, hi = val
        elif mode == 'abs' or mode == 'total': lo, hi = 0, val; run = val if mode == 'total' else run
        elif mode == 'add': lo, hi = run, run + val; run += val
        else: lo, hi = run - val, run; run -= val
        if mode == 'abs': run = val if i == 0 else run
        if a <= 0: continue
        y_hi, y_lo = base - (hi - vmin) * sc, base - (max(lo, vmin) - vmin) * sc
        if mode == 'range' and p.get('band'): lo_b, hi_b = p['band']; d.rectangle((90, base - (hi_b - vmin) * sc, W - 90, base - (lo_b - vmin) * sc), fill=(226, 240, 230))
        if mode == 'sub':
            d.rectangle((x, y_hi, x + bw, y_hi + (y_lo - y_hi) * a), fill=(214, 211, 205))
        else:
            d.rounded_rectangle((x, y_lo - (y_lo - y_hi) * a, x + bw, y_lo), 12, fill=col)
        if a > .9:
            vt = (p.get('fmt', '{}').format(val[0]) + '–' + str(val[1])) if mode == 'range' else p.get('fmt', '{}').format(val)
            vt = ('−' if mode == 'sub' else '+' if mode == 'add' else '') + vt
            inside = (y_lo - y_hi) > 90
            text(d, (x + bw / 2, (y_hi + y_lo) / 2 - 26 if inside else y_hi - 66), vt, G(600, 46 if bw > 150 else 38), (CREAM if inside and mode != 'sub' else ORANGE if mode == 'sub' else INK), 1, 'ma')
            for j, ll in enumerate(wrap(lab, S(700, 30), bw + 20)): text(d, (x + bw / 2, base + 22 + j * 36), ll, S(700, 30), MUTE, 1, 'ma')
    if p.get('foot'): para(d, 90, base + 120, p['foot'], G(600, 56), INK, ease((t - dur * .72) / .35))
def k_compare(v, d, t, dur, p):
    """two or three cards: (label, big, small)"""
    v.chrome(d, p['n']); para(d, 90, 290, p['head'], G(600, 80), INK, ease(t / .35))
    y = p.get('y', 520); hgt = p.get('h', 380); gap = (dur * .55) / len(p['cards'])
    for i, (lab, big, small) in enumerate(p['cards']):
        al = ease((t - .5 - i * gap) / .4); yy = y + i * (hgt + 40)
        if al > 0: d.rounded_rectangle((90, yy + (1 - al) * 26, W - 90, yy + hgt + (1 - al) * 26), 24, fill=mix(PAPER, al), outline=mix(LINE, al), width=3)
        text(d, (140, yy + 40), lab.upper(), S(700, 30), ORANGE, al); yb = para(d, 140, yy + 86, big, G(600, 64), INK, al, 800)
        para(d, 140, yb + 6, small, S(500, 40), MUTE, al, 800)
def k_chain(v, d, t, dur, p):
    """a vertical chain of cause → effect boxes"""
    v.chrome(d, p['n']); para(d, 90, 290, p['head'], G(600, 80), INK, ease(t / .35))
    y = 470; gap = (dur * .62) / len(p['steps'])
    for i, (a_, b_) in enumerate(p['steps']):
        al = ease((t - .5 - i * gap) / .35)
        if al > 0:
            d.rounded_rectangle((90, y, W - 90, y + 150), 20, fill=mix(PAPER, al), outline=mix(LINE, al), width=3)
            text(d, (130, y + 30), a_, G(600, 50), INK, al); text(d, (W - 130, y + 40), b_, S(700, 40), ORANGE if '↓' in b_ else GREEN, al, 'ra')
        y += 190
def k_question(v, d, t, dur, p):
    v.chrome(d, p['n']); text(d, (90, 290), 'The follow-up they’ll ask', G(600, 80), INK, ease(t / .35))
    al = ease((t - .4) / .35); lines = wrap('“' + p['q'] + '”', G(600, 52), 820); hh = 80 + len(lines) * 66
    if al > 0: d.rounded_rectangle((90, 440, W - 90, 440 + hh), 22, fill=mix(PAPER, al), outline=mix(LINE, al), width=3)
    for i, l in enumerate(lines): text(d, (130, 480 + i * 66), l, G(600, 52), INK, al)
    y = para(d, 90, 440 + hh + 90, p['a'], G(600, 64), GREEN, ease((t - dur * .3) / .35))
    if p.get('why'): para(d, 90, y + 40, p['why'], S(500, 44), MUTE, ease((t - dur * .5) / .35))
def k_say(v, d, t, dur, p):
    v.chrome(d, p['n']); text(d, (90, 290), 'Say it in an interview', G(600, 84), INK, ease(t / .35))
    al = ease((t - .3) / .4); lines = wrap('“' + p['say'] + '”', G(500, 64), 790); hh = 120 + len(lines) * 82
    if al > 0: d.rounded_rectangle((90, 470, W - 90, 470 + hh), 28, fill=mix(INK, al))
    for i, l in enumerate(lines): d.text((150, 530 + i * 82 + (1 - al) * 26), l, font=G(500, 64), fill=tuple(int(INK[k] + (CREAM[k] - INK[k]) * al) for k in range(3)))
    if p.get('then'): para(d, 90, 470 + hh + 70, p['then'], S(600, 44), MUTE, ease((t - dur * .5) / .35))
def k_end(v, d, t, dur, p):
    text(d, (90, 640), 'Now say it out loud.', G(600, 100), INK, ease(t / .35))
    para(d, 90, 800, 'Answer it on The Desk. Marked out of 5.', S(500, 52), MUTE, ease((t - .4) / .35))
    text(d, (90, 1060), 'Learn', G(600, 72), ORANGE, ease((t - .8) / .35)); text(d, (90, 1160), 'thedeskfinance.co.uk/learn', S(600, 48), INK, ease((t - 1) / .35))
KINDS = dict(title=k_title, points=k_points, bars=k_bars, compare=k_compare, chain=k_chain, question=k_question, say=k_say, end=k_end)

def frame(v, kind, p, t, dur):
    im = Image.new('RGB', (W, H), CREAM); d = ImageDraw.Draw(im); KINDS[kind](v, d, t, dur, p)
    fade = min(1, t / .25, (dur - t) / .25)
    if fade < 1: im = Image.blend(Image.new('RGB', (W, H), CREAM), im, max(0, fade))
    return im

def render(v, scenes, outdir, audio=None):
    os.makedirs(outdir, exist_ok=True); files = []
    for i, (dur, kind, p) in enumerate(scenes):
        tmp, fin = f'{outdir}/{v.slug}-{i}.tmp.mp4', f'{outdir}/{v.slug}-{i}.mp4'
        pr = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
        for f in range(int(dur * FPS)): pr.stdin.write(frame(v, kind, p, f / FPS, dur).tobytes())
        pr.stdin.close(); assert pr.wait() == 0; os.replace(tmp, fin); files.append(os.path.basename(fin))
    lst = f'{outdir}/{v.slug}.txt'; open(lst, 'w').write(''.join(f"file '{f}'\n" for f in files))
    out = f'{outdir}/{v.slug}.mp4'
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', out], check=True)
    return out

def stills(v, scenes, path, picks):
    ims = []
    for i in picks:
        dur, kind, p = scenes[i]; ims.append(frame(v, kind, p, dur * .9, dur).resize((300, 533)))
    c = Image.new('RGB', (len(ims) * 306, 533), (255, 255, 255))
    for k, im in enumerate(ims): c.paste(im, (k * 306, 0))
    c.save(path)
