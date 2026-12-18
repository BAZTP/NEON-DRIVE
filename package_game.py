"""Create a self-contained HTML version for local play using only the standard library."""
import base64
import json
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent


def inline(match):
    tag, path = match.groups()
    return f'<{tag}>{(ROOT / path).read_text(encoding="utf-8")}</{tag}>'


def package():
    files = [*ROOT.glob('*.webp'), *(ROOT / 'assets').glob('*.webp')]
    images = {
        p.relative_to(ROOT).as_posix(): 'data:image/webp;base64,' +
        base64.b64encode(p.read_bytes()).decode('ascii') for p in sorted(files)
    }
    html = (ROOT / 'aurora.html').read_text(encoding='utf-8')
    html = re.sub(r'<link rel="(style)sheet" href="([^"]+)">', inline, html)
    html = re.sub(r'<(script) src="([^"]+)"></script>', inline, html)
    html = html.replace('</head>', '<script>const offlineImages=' + json.dumps(images) +
                        '</script></head>')
    return html


if __name__ == '__main__':
    destination = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('NEON-DRIVE.html')
    if destination.resolve() in (ROOT / 'index.html', ROOT / 'aurora.html', ROOT / 'Ciudad de Naruto.html'):
        raise SystemExit('Elige un destino distinto de los archivos web del proyecto.')
    destination.write_text(package(), encoding='utf-8')
