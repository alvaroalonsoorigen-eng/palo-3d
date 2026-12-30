"""Hace public/ayto/telas.webp y telas-movil.webp: banderas y carteles del Ayuntamiento en una sola lámina.
Uso: uv run --with playwright --with pillow python scripts/banderas.py"""
import io, os
from PIL import Image
from playwright.sync_api import sync_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
with sync_playwright() as p:
    b = p.chromium.launch(channel='chrome'); g = b.new_page(viewport={'width': 2048, 'height': 1366}); g.goto('file://' + R + '/scripts/banderas/lamina.html'); g.wait_for_timeout(800)
    im = Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA'); b.close()
os.makedirs(R + '/public/ayto', exist_ok=True)
im.save(R + '/public/ayto/telas.webp', quality=86, method=6); im.resize((1024, 683), 3).save(R + '/public/ayto/telas-movil.webp', quality=86, method=6)
for f in ('telas', 'telas-movil'): print(f, os.path.getsize(f'{R}/public/ayto/{f}.webp') // 1024, 'KB')
