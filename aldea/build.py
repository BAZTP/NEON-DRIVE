from pathlib import Path
from base64 import b64encode
import json
root=Path(__file__).parent
images=['6a9f','4084','7c97','c4d1','1fc9','inside']
src=(root/'page.html').read_text()
js='\n'.join((root/f).read_text() for f in ('render.js','village.js','rooms.js','folk.js','tour.js','talk.js','visits.js'))
src=src.replace('/*TOUR*/',js).replace('/*PAINT*/',json.dumps(['data:image/webp;base64,'+b64encode((root/(id+'.webp')).read_bytes()).decode() for id in images]))
(root.parent/'Ciudad de Naruto.html').write_text(src)
