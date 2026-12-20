"""Genera los iconos de la app (pantalla de inicio de iOS/Android y favicon).

El perro de public/logo.png viene sobre un recuadro crema; se recorta (relleno
desde los bordes: el contorno negro del dibujo hace de frontera) y se pone
sobre el amarillo de marca (#E6A800), como el icono de app del kit de marca.

    python3 scripts/iconos.py

Los ficheros llevan versión en el nombre (…-v2.png): iOS guarda el icono por
dirección y no vuelve a pedirlo, así que para cambiarlo hay que cambiar la URL.
Si se rehacen, subir la versión aquí, en app/layout.tsx y en app/manifest.ts.
"""
from pathlib import Path
from PIL import Image

V = 'v2'
AMARILLO = (0xE6, 0xA8, 0x00, 255)
raiz = Path(__file__).resolve().parent.parent
pub = raiz / 'public'

src = Image.open(pub / 'logo.png').convert('RGBA').crop((18, 18, 227, 253))
w, h = src.size
px = src.load()
fondo = lambda c: c[0] > 225 and c[1] > 215 and c[2] > 200 and abs(c[0] - c[2]) < 40
transparente = set()
pila = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
while pila:
    x, y = pila.pop()
    if (x, y) in transparente or not (0 <= x < w and 0 <= y < h) or not fondo(px[x, y]):
        continue
    transparente.add((x, y))
    pila += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
perro = src.copy()
for x, y in transparente:
    r, g, b, _ = px[x, y]
    perro.putpixel((x, y), (r, g, b, 0))


def icono(size, margen):
    lienzo = Image.new('RGBA', (size, size), AMARILLO)
    k = size * (1 - 2 * margen) / max(perro.size)
    p = perro.resize((round(perro.width * k), round(perro.height * k)), Image.LANCZOS)
    lienzo.alpha_composite(p, ((size - p.width) // 2, (size - p.height) // 2 + round(size * 0.02)))
    return lienzo.convert('RGB')  # opaco: iOS pinta de negro la transparencia


(pub / 'icons').mkdir(exist_ok=True)
icono(180, 0.10).save(pub / 'icons' / f'apple-touch-icon-{V}.png', optimize=True)
icono(192, 0.10).save(pub / 'icons' / f'icon-192-{V}.png', optimize=True)
icono(512, 0.10).save(pub / 'icons' / f'icon-512-{V}.png', optimize=True)
icono(512, 0.20).save(pub / 'icons' / f'icon-512-maskable-{V}.png', optimize=True)  # Android recorta en círculo
# Rutas fijas que algunos navegadores piden sin mirar el HTML.
icono(180, 0.10).save(pub / 'apple-touch-icon.png', optimize=True)
icono(180, 0.10).save(pub / 'apple-touch-icon-precomposed.png', optimize=True)
icono(48, 0.04).save(pub / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)])
print('iconos', V, 'generados')
