"""
Dedektif panosu için gerçekçi dokular üretir (yalnızca Pillow kullanır):
  public/textures/cork.png    — döşenebilir (tileable) mantar dokusu, 512x512
  public/textures/wood_h.png  — yatay ceviz çerçeve dokusu (üst/alt kenar)
  public/textures/wood_v.png  — dikey ceviz çerçeve dokusu (sol/sağ kenar)

Çalıştırma:  python scripts/generate-board-textures.py
"""
import math
import os
import random

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps

random.seed(1998)
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'textures')
os.makedirs(OUT, exist_ok=True)


def tile_blur(img, radius):
    """Kenarları sarmalayarak (wrap) bulanıklaştırır; böylece doku döşenebilir kalır."""
    w, h = img.size
    big = Image.new(img.mode, (w * 3, h * 3))
    for i in range(3):
        for j in range(3):
            big.paste(img, (i * w, j * h))
    big = big.filter(ImageFilter.GaussianBlur(radius))
    return big.crop((w, h, 2 * w, 2 * h))


def lerp(a, b, t):
    return tuple(int(a[k] + (b[k] - a[k]) * t) for k in range(3))


# ---------------------------------------------------------------- MANTAR
def make_cork(size=512):
    dark_gap = (92, 60, 33)
    shades = [(138, 96, 58), (150, 106, 64), (160, 114, 70), (168, 121, 76), (178, 131, 84), (146, 101, 60)]

    color = Image.new('RGB', (size, size), dark_gap)
    height = Image.new('L', (size, size), 0)
    dc, dh = ImageDraw.Draw(color), ImageDraw.Draw(height)

    # Büyük ölçekli renk dalgalanması (bazı bölgeler biraz daha koyu/açık)
    tone = Image.effect_noise((size, size), 90).convert('L')
    tone = tile_blur(tone, 40)
    tone = ImageOps.autocontrast(tone)

    for _ in range(26000):
        cx, cy = random.uniform(0, size), random.uniform(0, size)
        r = random.choice([1.0, 1.3, 1.6, 1.9, 2.2, 2.6, 3.1, 3.8]) * random.uniform(0.8, 1.2)
        n = random.randint(5, 8)
        rot = random.uniform(0, math.tau)
        stretch = random.uniform(0.6, 1.0)
        pts = []
        for k in range(n):
            a = rot + k * math.tau / n
            rr = r * random.uniform(0.65, 1.15)
            pts.append((math.cos(a) * rr, math.sin(a) * rr * stretch))

        t = tone.getpixel((int(cx) % size, int(cy) % size)) / 255.0
        base = random.choice(shades)
        col = lerp(base, (118, 80, 46), 0.3 * (1 - t))
        j = random.randint(-9, 9)
        col = tuple(max(0, min(255, c + j)) for c in col)
        hval = random.randint(150, 255)

        for ox in (-size, 0, size):
            for oy in (-size, 0, size):
                x0, y0 = cx + ox, cy + oy
                if -8 < x0 < size + 8 and -8 < y0 < size + 8:
                    poly = [(x0 + px, y0 + py) for px, py in pts]
                    dc.polygon(poly, fill=col)
                    dh.polygon(poly, fill=hval)

    # Kabartma ışığı: yükseklik haritasından sol-üst ışıklı gölgelendirme
    height = tile_blur(height, 1.1)
    shifted = ImageChops.offset(height, 1, 1)
    relief = ImageChops.subtract(height, shifted, scale=1, offset=128)
    relief = tile_blur(relief, 0.6)
    light = ImageOps.colorize(relief, black=(84, 76, 68), white=(196, 188, 176), mid=(128, 128, 128))
    color = ImageChops.overlay(color, light)

    # İnce gren
    grain = Image.effect_noise((size, size), 28).convert('L')
    grain = ImageOps.colorize(grain, black=(112, 112, 112), white=(144, 144, 144))
    color = ImageChops.overlay(color, grain)

    color = tile_blur(color, 0.45)
    color.save(os.path.join(OUT, 'cork.png'), optimize=True)


# ---------------------------------------------------------------- CEVİZ AHŞAP
def make_wood(w=1400, h=80):
    distort = Image.effect_noise((w // 4, h), 120).convert('L').filter(ImageFilter.GaussianBlur(6))
    distort = ImageOps.autocontrast(distort).resize((w, h), Image.BICUBIC)
    knots = Image.effect_noise((w // 16, h // 4), 120).convert('L').filter(ImageFilter.GaussianBlur(2))
    knots = ImageOps.autocontrast(knots).resize((w, h), Image.BICUBIC)

    dark, mid, light = (34, 19, 10), (72, 42, 22), (104, 64, 36)
    img = Image.new('RGB', (w, h))
    px = img.load()
    dpx, kpx = distort.load(), knots.load()
    for y in range(h):
        for x in range(w):
            d = dpx[x, y] / 255.0
            k = kpx[x, y] / 255.0
            ring = math.sin((y * 0.55 + d * 14 + k * 4) * 1.15)
            v = (ring + 1) / 2
            v = v ** 2.2  # ince koyu damarlar
            col = lerp(mid, dark, v * 0.85)
            col = lerp(col, light, max(0, (d - 0.55)) * 0.9)
            px[x, y] = col

    # Uzun lifler (ince çizgiler)
    dr = ImageDraw.Draw(img)
    for _ in range(260):
        y = random.uniform(0, h)
        x0 = random.uniform(-200, w)
        ln = random.uniform(80, 420)
        dr.line([(x0, y), (x0 + ln, y + random.uniform(-1.5, 1.5))],
                fill=random.choice([(28, 15, 8), (88, 54, 30)]), width=1)

    # Cila: kenar boyunca yuvarlatılmış profil (üst açık, alt koyu)
    shade = Image.new('L', (1, h))
    for y in range(h):
        t = y / (h - 1)
        val = 200 - int(150 * t) + int(55 * math.exp(-((t - 0.18) ** 2) / 0.004))
        shade.putpixel((0, y), max(0, min(255, val)))
    shade = shade.resize((w, h))
    shade_rgb = ImageOps.colorize(shade, black=(30, 30, 30), white=(225, 225, 225))
    img = ImageChops.overlay(img, shade_rgb)

    grain = Image.effect_noise((w, h), 18).convert('L')
    img = ImageChops.overlay(img, ImageOps.colorize(grain, (110, 110, 110), (150, 150, 150)))

    img.save(os.path.join(OUT, 'wood_h.png'), optimize=True)
    img.rotate(-90, expand=True).save(os.path.join(OUT, 'wood_v.png'), optimize=True)


make_cork()
make_wood()
print('textures written to', os.path.abspath(OUT))
